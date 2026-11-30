import { describe, expect, it } from "@jest/globals";
import type { NextApiRequest } from "next";
import {
  ANALYTICS_EXCLUSION_COOKIE,
  excludesVacancyAnalytics,
} from "@/lib/analytics/vacancy-usage";

const request = (headers: NextApiRequest["headers"]) =>
  ({ headers }) as NextApiRequest;

describe("vacancy usage privacy exclusions", () => {
  it("excludes localhost", () => {
    expect(excludesVacancyAnalytics(request({ host: "localhost:3100" }))).toBe(
      true,
    );
  });

  it("excludes a browser carrying the opt-out cookie", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    Object.defineProperty(process.env, "NODE_ENV", { value: "production" });

    expect(
      excludesVacancyAnalytics(
        request({
          host: "www.chiholiu.com",
          cookie: `${ANALYTICS_EXCLUSION_COOKIE}=1`,
        }),
      ),
    ).toBe(true);

    Object.defineProperty(process.env, "NODE_ENV", { value: originalNodeEnv });
  });

  it("allows production traffic without an exclusion signal", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    Object.defineProperty(process.env, "NODE_ENV", { value: "production" });

    expect(
      excludesVacancyAnalytics(request({ host: "www.chiholiu.com" })),
    ).toBe(false);

    Object.defineProperty(process.env, "NODE_ENV", { value: originalNodeEnv });
  });
});
