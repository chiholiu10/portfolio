import type { NextApiRequest } from "next";
import { afterEach, describe, expect, it } from "@jest/globals";
import {
  getTrustedClientAddress,
  isAllowedRequestOrigin,
} from "./request-security";

const originalEnvironment = { ...process.env };

const request = (
  headers: NextApiRequest["headers"],
  remoteAddress = "127.0.0.1",
) =>
  ({
    headers,
    socket: { remoteAddress },
  }) as NextApiRequest;

afterEach(() => {
  process.env = { ...originalEnvironment };
});

describe("request security", () => {
  it("allows configured origins and rejects unrelated origins", () => {
    process.env.VACANCY_ALLOWED_ORIGINS = "https://www.chiholiu.com";

    expect(
      isAllowedRequestOrigin(
        request({ origin: "https://www.chiholiu.com" }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(true);
    expect(
      isAllowedRequestOrigin(
        request({ origin: "https://attacker.example" }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(false);
  });

  it("allows a configured origin when Fetch Metadata says cross-site", () => {
    process.env.VACANCY_ALLOWED_ORIGINS = "https://www.chiholiu.com";

    expect(
      isAllowedRequestOrigin(
        request({
          origin: "https://www.chiholiu.com",
          "sec-fetch-site": "cross-site",
        }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(true);
    expect(
      isAllowedRequestOrigin(
        request({
          origin: "https://attacker.example",
          "sec-fetch-site": "cross-site",
        }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(false);
  });

  it("allows the exact same-origin host without a production allowlist entry", () => {
    process.env = {
      ...process.env,
      NODE_ENV: "production",
    };
    delete process.env.VACANCY_ALLOWED_ORIGINS;

    expect(
      isAllowedRequestOrigin(
        request({
          origin: "https://www.chiholiu.com",
          host: "www.chiholiu.com",
          "sec-fetch-site": "cross-site",
        }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(true);
    expect(
      isAllowedRequestOrigin(
        request({
          origin: "https://attacker.example",
          host: "www.chiholiu.com",
        }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(false);
    expect(
      isAllowedRequestOrigin(
        request({
          origin: "http://www.chiholiu.com",
          host: "www.chiholiu.com",
        }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(false);
  });

  it("rejects browser requests marked as cross-site", () => {
    expect(
      isAllowedRequestOrigin(
        request({ "sec-fetch-site": "cross-site" }),
        "VACANCY_ALLOWED_ORIGINS",
      ),
    ).toBe(false);
  });

  it("ignores generic forwarded addresses unless the proxy is trusted", () => {
    const forwardedRequest = request(
      { "x-forwarded-for": "203.0.113.1" },
      "10.0.0.2",
    );

    expect(getTrustedClientAddress(forwardedRequest)).toBe("10.0.0.2");
    process.env.TRUST_PROXY = "true";
    expect(getTrustedClientAddress(forwardedRequest)).toBe("203.0.113.1");
  });

  it("uses Vercel's platform address without enabling a generic proxy", () => {
    expect(
      getTrustedClientAddress(
        request({ "x-vercel-forwarded-for": "198.51.100.8" }),
      ),
    ).toBe("198.51.100.8");
  });
});
