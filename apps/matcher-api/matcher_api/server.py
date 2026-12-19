"""Private ASGI service. Logs contain request IDs and categories, never request text."""

import hmac
import json
import logging
import re
import time
import uuid
from typing import cast

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from starlette.concurrency import run_in_threadpool

from .capacity import AnalysisCapacity, CapacityBusy
from .contracts import Project as ProjectContract
from .matcher import match_vacancy
from .request_context import request_id as current_request_id
from .settings import get_settings

logger = logging.getLogger("matcher")
capacity = AnalysisCapacity()
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class EvidenceClaim(BaseModel):
    model_config = ConfigDict(strict=True)
    id: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=200)
    skill: str = Field(max_length=100)
    statement: str = Field(min_length=20, max_length=2000)
    context: str = Field(min_length=1, max_length=500)
    ownership: str = Field(pattern=r"^(individual|shared|team)$")
    source: str = Field(pattern=r"^(contribution|technology|impact|result)$")


class ProjectPayload(BaseModel):
    model_config = ConfigDict(strict=True)
    id: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=200)
    title: str = Field(max_length=1000)
    summary: str = Field(default="", max_length=100000)
    claims: list[EvidenceClaim] = Field(default_factory=list, max_length=100)


class MatchRequest(BaseModel):
    model_config = ConfigDict(strict=True)
    vacancy: str = Field(min_length=40, max_length=8000)
    projects: list[ProjectPayload] = Field(max_length=100)


def response(status_code, payload, retry_after=None):
    headers = {"Cache-Control": "no-store"}
    if retry_after is not None:
        headers["Retry-After"] = str(retry_after)
    return JSONResponse(payload, status_code=status_code, headers=headers)


@app.middleware("http")
async def request_logging(request: Request, call_next):
    supplied = request.headers.get("X-Request-ID", "")
    request_id = (
        supplied if re.fullmatch(r"[a-zA-Z0-9-]{1,64}", supplied) else str(uuid.uuid4())
    )
    context_token = current_request_id.set(request_id)
    started = time.monotonic()
    try:
        try:
            result = await call_next(request)
        except Exception as error:
            logger.error(
                json.dumps(
                    {
                        "event": "matcher_failure",
                        "requestId": request_id,
                        "category": type(error).__name__,
                    }
                )
            )
            result = response(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                {"code": "MATCHER_UNAVAILABLE"},
            )
        result.headers["X-Request-ID"] = request_id
        if request.url.path == "/match":
            logger.info(
                json.dumps(
                    {
                        "event": "matcher_request",
                        "requestId": request_id,
                        "status": result.status_code,
                        "durationMs": round((time.monotonic() - started) * 1000),
                    }
                )
            )
        return result
    finally:
        current_request_id.reset(context_token)


@app.get("/health")
async def health():
    return response(status.HTTP_200_OK, {"ok": True})


@app.get("/ready")
async def ready():
    token = get_settings().matcher_api_token
    configured = bool(token and token.get_secret_value())
    status_code = (
        status.HTTP_200_OK if configured else status.HTTP_503_SERVICE_UNAVAILABLE
    )
    return response(status_code, {"ok": configured})


@app.post("/match")
async def match(request: Request):
    token = get_settings().matcher_api_token
    secret = token.get_secret_value() if token else ""
    if not secret or not hmac.compare_digest(
        request.headers.get("Authorization", "").encode(), ("Bearer " + secret).encode()
    ):
        return response(status.HTTP_401_UNAUTHORIZED, {"error": "Unauthorized"})
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > 300000:
            return response(
                status.HTTP_413_CONTENT_TOO_LARGE,
                {"error": "Request too large"},
            )
    try:
        payload = MatchRequest.model_validate_json(body)
    except (ValidationError, ValueError):
        return response(status.HTTP_400_BAD_REQUEST, {"error": "Invalid request"})

    def analyse():
        with capacity.slot():
            return match_vacancy(
                payload.vacancy,
                [
                    cast(ProjectContract, project.model_dump())
                    for project in payload.projects
                ],
            )

    try:
        result = await run_in_threadpool(analyse)
        return response(status.HTTP_200_OK, result)
    except CapacityBusy:
        return response(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            {"code": "MATCHER_BUSY"},
            retry_after=5,
        )


if __name__ == "__main__":
    import uvicorn

    logging.basicConfig(level=logging.INFO, format="%(message)s")
    settings = get_settings()
    uvicorn.run(
        app,
        host=settings.host,
        port=settings.port,
        access_log=False,
        limit_concurrency=64,
        timeout_keep_alive=5,
    )
