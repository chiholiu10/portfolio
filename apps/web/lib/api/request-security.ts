import type { NextApiRequest } from "next";

const configuredOrigins = (name: string) =>
  (process.env[name] || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

export const isAllowedRequestOrigin = (
  request: NextApiRequest,
  environmentName: string,
) => {
  if (request.headers["sec-fetch-site"] === "cross-site") return false;
  const origin = request.headers.origin;
  if (!origin) return true;

  try {
    const parsedOrigin = new URL(origin).origin;
    const allowed = configuredOrigins(environmentName);
    if (allowed.includes(parsedOrigin)) return true;
    return (
      process.env.NODE_ENV !== "production" &&
      new URL(origin).host === request.headers.host
    );
  } catch {
    return false;
  }
};

export const getTrustedClientAddress = (request: NextApiRequest) => {
  const vercelForwarded = request.headers["x-vercel-forwarded-for"];
  const trustedForwarded =
    process.env.TRUST_PROXY === "true"
      ? request.headers["x-forwarded-for"]
      : undefined;
  const forwarded = vercelForwarded || trustedForwarded;
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (
    value?.split(",")[0]?.trim() || request.socket.remoteAddress || "unknown"
  );
};
