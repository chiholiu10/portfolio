import type { NextApiRequest, NextApiResponse } from "next";
import { HTTP_STATUS } from "@/lib/http/status";
import { matcherEndpoint } from "@/lib/matcher-service";

type HealthResponse = {
  ok: boolean;
  service: "portfolio-web" | "portfolio-matcher";
};

export default async function handler(
  _request: NextApiRequest,
  response: NextApiResponse<HealthResponse>,
) {
  response.setHeader("Cache-Control", "no-store");
  const serviceUrl = process.env.MATCHER_API_URL;
  const token = process.env.MATCHER_API_TOKEN;
  if (!serviceUrl || !token) {
    return response
      .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
      .json({ ok: false, service: "portfolio-matcher" });
  }

  try {
    const requiresPublicHttps =
      process.env.NODE_ENV === "production" &&
      process.env.MATCHER_ALLOW_PRIVATE_HTTP !== "true";
    const endpoint = matcherEndpoint(serviceUrl, requiresPublicHttps);
    const readyUrl = new URL("/ready", endpoint);
    const ready = await fetch(readyUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    if (!ready.ok) {
      return response
        .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
        .json({ ok: false, service: "portfolio-matcher" });
    }
    const payload = await ready.json();
    if (payload?.ok !== true) {
      return response
        .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
        .json({ ok: false, service: "portfolio-matcher" });
    }
  } catch {
    return response
      .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
      .json({ ok: false, service: "portfolio-matcher" });
  }

  return response
    .status(HTTP_STATUS.OK)
    .json({ ok: true, service: "portfolio-web" });
}
