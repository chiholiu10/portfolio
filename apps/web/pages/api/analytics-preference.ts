import type { NextApiRequest, NextApiResponse } from "next";
import { ANALYTICS_EXCLUSION_COOKIE } from "@/lib/analytics/vacancy-usage";
import { HTTP_STATUS } from "@/lib/http/status";

const cookie = (excluded: boolean) => {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const age = excluded ? 60 * 60 * 24 * 365 : 0;
  return `${ANALYTICS_EXCLUSION_COOKIE}=${excluded ? "1" : ""}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${secure}`;
};

export const hasValidAnalyticsOrigin = (req: NextApiRequest) => {
  if (!req.headers.origin) return false;
  try {
    const allowedOrigin =
      process.env.ANALYTICS_ALLOWED_ORIGIN ||
      (process.env.NODE_ENV === "production"
        ? "https://www.chiholiu.com"
        : `http://${req.headers.host}`);
    return new URL(req.headers.origin).origin === new URL(allowedOrigin).origin;
  } catch {
    return false;
  }
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    const excluded = req.headers.cookie
      ?.split(";")
      .some((part) => part.trim() === `${ANALYTICS_EXCLUSION_COOKIE}=1`);
    return res.status(HTTP_STATUS.OK).json({ excluded: Boolean(excluded) });
  }
  if (req.method !== "POST" && req.method !== "DELETE") {
    res.setHeader("Allow", "GET, POST, DELETE");
    return res
      .status(HTTP_STATUS.METHOD_NOT_ALLOWED)
      .json({ error: "Unsupported method." });
  }
  if (!hasValidAnalyticsOrigin(req)) {
    return res
      .status(HTTP_STATUS.FORBIDDEN)
      .json({ error: "This request is not allowed." });
  }
  res.setHeader("Set-Cookie", cookie(req.method === "POST"));
  return res.status(HTTP_STATUS.OK).json({ excluded: req.method === "POST" });
}
