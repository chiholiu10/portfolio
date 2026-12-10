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
  const isCrossSite = request.headers["sec-fetch-site"] === "cross-site";
  const origin = request.headers.origin;
  if (!origin) return !isCrossSite;

  try {
    const parsedOrigin = new URL(origin).origin;
    const allowed = configuredOrigins(environmentName);
    if (allowed.includes(parsedOrigin)) return true;
    const requestHost = request.headers.host;
    if (!requestHost) return false;
    return process.env.NODE_ENV === "production"
      ? parsedOrigin === new URL(`https://${requestHost}`).origin
      : new URL(origin).host === requestHost;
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
