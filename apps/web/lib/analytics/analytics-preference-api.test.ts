import { describe, expect, it, jest } from "@jest/globals";
import type { NextApiRequest, NextApiResponse } from "next";
import handler from "@/pages/api/analytics-preference";

const request = (method: string, cookie?: string) =>
  ({
    method,
    headers: {
      host: "localhost:3100",
      origin: "http://localhost:3100",
      cookie,
    },
  }) as NextApiRequest;

const response = () => {
  const res = {
    setHeader: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
  };
  res.status.mockReturnValue(res);
  return res as unknown as NextApiResponse;
};

describe("analytics preference API", () => {
  it("sets an HttpOnly same-site exclusion cookie", () => {
    const res = response();
    handler(request("POST"), res);

    expect(res.setHeader).toHaveBeenCalledWith(
      "Set-Cookie",
      expect.stringContaining(
        "portfolio_analytics_excluded=1; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict",
      ),
    );
  });

  it("reports the current browser preference", () => {
    const res = response();
    handler(
      request("GET", "portfolio_analytics_excluded=1; another=value"),
      res,
    );

    expect(res.json).toHaveBeenCalledWith({ excluded: true });
  });

  it("reports an enabled preference when no exclusion cookie exists", () => {
    const res = response();
    handler(request("GET"), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ excluded: false });
  });

  it("clears the exclusion cookie through a same-origin request", () => {
    const res = response();
    handler(request("DELETE"), res);

    expect(res.setHeader).toHaveBeenCalledWith(
      "Set-Cookie",
      expect.stringContaining(
        "portfolio_analytics_excluded=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
      ),
    );
    expect(res.json).toHaveBeenCalledWith({ excluded: false });
  });

  it("rejects unsupported methods and publishes the allowed methods", () => {
    const res = response();
    handler(request("PUT"), res);

    expect(res.setHeader).toHaveBeenCalledWith("Allow", "GET, POST, DELETE");
    expect(res.status).toHaveBeenCalledWith(405);
  });

  it("rejects cross-origin preference changes", () => {
    const req = request("POST");
    req.headers.origin = "https://attacker.example";
    const res = response();
    handler(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("rejects a different protocol even when the host matches", () => {
    const req = request("POST");
    req.headers.origin = "https://localhost:3100";
    const res = response();
    handler(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("rejects a missing or malformed origin", () => {
    const missingOrigin = request("POST");
    delete missingOrigin.headers.origin;
    const malformedOrigin = request("POST");
    malformedOrigin.headers.origin = "not a URL";

    const firstResponse = response();
    handler(missingOrigin, firstResponse);
    expect(firstResponse.status).toHaveBeenCalledWith(403);

    const secondResponse = response();
    handler(malformedOrigin, secondResponse);
    expect(secondResponse.status).toHaveBeenCalledWith(403);
  });
});
