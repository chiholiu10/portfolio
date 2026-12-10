import { afterEach, beforeEach, expect, it, jest } from "@jest/globals";
import type { NextApiRequest, NextApiResponse } from "next";
import handler from "@/pages/api/health";

const originalEnvironment = { ...process.env };
const originalFetch = global.fetch;

const response = () => {
  const result = {
    setHeader: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
  };
  result.status.mockReturnValue(result);
  return result;
};

beforeEach(() => {
  process.env = {
    ...process.env,
    NODE_ENV: "test",
    MATCHER_API_URL: "http://127.0.0.1:8000",
    MATCHER_API_TOKEN: "test-token",
  };
});

afterEach(() => {
  global.fetch = originalFetch;
  process.env = { ...originalEnvironment };
  jest.restoreAllMocks();
});

it("reports ready only when the configured matcher is reachable", async () => {
  global.fetch = jest
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ ok: true }));
  const res = response();

  await handler({} as NextApiRequest, res as unknown as NextApiResponse);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
    ok: true,
    service: "portfolio-web",
  });
  expect(global.fetch).toHaveBeenCalledWith(
    expect.objectContaining({ href: "http://127.0.0.1:8000/ready" }),
    expect.objectContaining({ cache: "no-store" }),
  );
});

it("reports matcher outage instead of reporting a false web health status", async () => {
  delete process.env.MATCHER_API_URL;
  const res = response();

  await handler({} as NextApiRequest, res as unknown as NextApiResponse);

  expect(res.status).toHaveBeenCalledWith(503);
  expect(res.json).toHaveBeenCalledWith({
    ok: false,
    service: "portfolio-matcher",
  });
});
