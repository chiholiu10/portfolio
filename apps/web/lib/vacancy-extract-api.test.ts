import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import type { NextApiRequest, NextApiResponse } from "next";
import handler from "../pages/api/vacancy-extract";
import { makeHeifFixture } from "./vacancy-document.fixtures";

const originalApiKey = process.env.GEMINI_API_KEY;

const request = (
  data: string,
  address: string,
  mimeType: string = "image/png",
) =>
  ({
    method: "POST",
    headers: {
      host: "www.chiholiu.com",
      origin: "https://www.chiholiu.com",
      "content-type": "application/json",
    },
    socket: { remoteAddress: address },
    body: {
      fileName: mimeType === "image/heic" ? "vacancy.heic" : "vacancy.png",
      mimeType,
      data,
    },
  }) as unknown as NextApiRequest;

const response = () => {
  const result = {
    setHeader: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
  };
  result.status.mockReturnValue(result);
  return result;
};

const providerResponse = (body: unknown, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as Response;

const validPng = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]).toString("base64");
const validHeic = Buffer.from(
  makeHeifFixture("heic", ["mif1", "heic", "miaf"]),
).toString("base64");
const heicStub = Buffer.from([
  0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63, 0x00,
  0x00, 0x00, 0x00, 0x68, 0x65, 0x69, 0x63,
]).toString("base64");

beforeAll(() => {
  process.env.GEMINI_API_KEY = "test-key";
});

afterEach(() => {
  jest.restoreAllMocks();
});

afterAll(() => {
  if (originalApiKey) process.env.GEMINI_API_KEY = originalApiKey;
  else delete process.env.GEMINI_API_KEY;
});

describe("vacancy extraction API", () => {
  it("rejects a spoofed PNG before calling the AI provider", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");
    const res = response();

    await handler(
      request(Buffer.from("not an image").toString("base64"), "127.0.0.11"),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(415);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns extracted vacancy text for a valid document", async () => {
    const extractedText =
      "Senior frontend vacancy requiring React, TypeScript, accessibility and collaboration.";
    jest.spyOn(global, "fetch").mockResolvedValueOnce(
      providerResponse({
        candidates: [{ content: { parts: [{ text: extractedText }] } }],
      }),
    );
    const res = response();

    await handler(
      request(validPng, "127.0.0.12"),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ text: extractedText });
  });

  it("accepts a signature-verified HEIC camera photo", async () => {
    const extractedText =
      "Senior frontend vacancy requiring React, TypeScript, accessibility and collaboration.";
    const fetchSpy = jest.spyOn(global, "fetch").mockResolvedValueOnce(
      providerResponse({
        candidates: [{ content: { parts: [{ text: extractedText }] } }],
      }),
    );
    const res = response();

    await handler(
      request(validHeic, "127.0.0.14", "image/heic"),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    const requestBody = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(requestBody.contents[0].parts[1].inline_data.mime_type).toBe(
      "image/heic",
    );
  });

  it("rejects a HEIC signature stub before calling the AI provider", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");
    const res = response();

    await handler(
      request(heicStub, "127.0.0.15", "image/heic"),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(415);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("fails closed when the AI provider is unavailable", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(providerResponse({}, 503));
    const res = response();

    await handler(
      request(validPng, "127.0.0.13"),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      error: "The document could not be read. Paste the vacancy text instead.",
    });
  });
});
