# Matcher API review rules

Review only issues introduced by the pull request. Ignore Python formatting,
import ordering and simple refactoring suggestions; Ruff owns those concerns.
Do not apply these production rules to `test_*.py` or the synchronous local
development supervisor in `dev.py`.

- FastAPI `async def` middleware and route handlers must not perform blocking
  network, file or sleep operations directly. Keep synchronous provider calls,
  including `urllib.request`, behind `run_in_threadpool` or replace them with a
  genuinely asynchronous client. Flag changes that move provider work back onto
  the event loop.
- Never log or include raw vacancy text, project evidence, authorization values,
  provider keys or request bodies in errors. Structured logs may contain only
  bounded operational metadata such as request IDs, event names, status codes,
  durations and exception categories. Broad exception handling is allowed only
  at an explicit application boundary when it logs safely and returns a stable
  fallback response; never allow `except Exception: pass`.
- New or changed API request models must use strict Pydantic v2 `ConfigDict`,
  explicit field bounds and constrained values where applicable. Preserve
  authentication, request-size limits, capacity controls, stable error
  contracts and the thread-pool boundary when changing an endpoint.
