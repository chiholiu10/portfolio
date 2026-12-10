import { afterEach, describe, expect, it, jest } from "@jest/globals";
import type { NextApiRequest, NextApiResponse } from "next";
import careerAgentHandler, {
  config as careerAgentConfig,
} from "../pages/api/career-agent";
import contactHandler, { config as contactConfig } from "../pages/api/contact";
import vacancyMatchHandler, {
  config as vacancyMatchConfig,
} from "../pages/api/vacancy-match";
import vacancyExtractHandler, {
  config as vacancyExtractConfig,
} from "../pages/api/vacancy-extract";

type ApiHandler = (
  request: NextApiRequest,
  response: NextApiResponse,
) => Promise<void>;

const handlers: Array<[string, ApiHandler]> = [
  ["contact", contactHandler as ApiHandler],
  ["career agent", careerAgentHandler as ApiHandler],
  ["vacancy matcher", vacancyMatchHandler as ApiHandler],
  ["vacancy document extraction", vacancyExtractHandler as ApiHandler],
];

const request = ({
  method = "POST",
  origin = "https://attacker.invalid",
  body = {},
} = {}) =>
  ({
    method,
    headers: {
      host: "www.chiholiu.com",
      origin,
      "content-type": "application/json",
    },
    socket: { remoteAddress: "127.0.0.1" },
    body,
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

describe.each(handlers)("%s API security boundary", (_name, handler) => {
  it("rejects an untrusted origin", async () => {
    const res = response();
    await handler(request(), res as unknown as NextApiResponse);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("rejects an unsupported HTTP method", async () => {
    const res = response();
    await handler(
      request({ method: "GET", origin: "https://www.chiholiu.com" }),
      res as unknown as NextApiResponse,
    );
    expect(res.status).toHaveBeenCalledWith(405);
  });

  it("rejects invalid same-origin input before external work", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");
    const res = response();
    await handler(
      request({ origin: "https://www.chiholiu.com" }),
      res as unknown as NextApiResponse,
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

describe("API request size limits", () => {
  it("keeps explicit limits on every public write endpoint", () => {
    expect(contactConfig.api.bodyParser.sizeLimit).toBe("8kb");
    expect(careerAgentConfig.api.bodyParser.sizeLimit).toBe("4kb");
    expect(vacancyMatchConfig.api.bodyParser.sizeLimit).toBe("16kb");
    expect(vacancyExtractConfig.api.bodyParser.sizeLimit).toBe("4mb");
  });
});

describe("vacancy matcher production origin", () => {
  const originalEnvironment = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnvironment };
  });

  it("does not return 403 for a same-origin production browser request", async () => {
    process.env = {
      ...process.env,
      NODE_ENV: "production",
    };
    delete process.env.VACANCY_ALLOWED_ORIGINS;
    delete process.env.MATCHER_API_URL;
    delete process.env.MATCHER_API_TOKEN;

    const res = response();
    await vacancyMatchHandler(
      request({
        origin: "https://www.chiholiu.com",
        body: {
          vacancy:
            "Looking for a frontend developer experienced in React and TypeScript.",
        },
      }),
      res as unknown as NextApiResponse,
    );

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      error: "The vacancy matcher has not been configured yet.",
    });
  });
});
