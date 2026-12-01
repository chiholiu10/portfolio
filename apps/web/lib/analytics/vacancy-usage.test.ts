import { afterEach, describe, expect, it, jest } from "@jest/globals";
import type { NextApiRequest } from "next";
import {
  ANALYTICS_EXCLUSION_COOKIE,
  excludesVacancyAnalytics,
  recordVacancyUsage,
} from "@/lib/analytics/vacancy-usage";

const originalEnvironment = { ...process.env };

const useProductionEnvironment = () => {
  Object.defineProperty(process.env, "NODE_ENV", {
    configurable: true,
    value: "production",
  });
  delete process.env.VERCEL_ENV;
};

const request = (headers: NextApiRequest["headers"]) =>
  ({ headers }) as NextApiRequest;

afterEach(() => {
  jest.restoreAllMocks();
  process.env = { ...originalEnvironment };
});

describe("vacancy usage privacy exclusions", () => {
  it("excludes localhost", () => {
    expect(excludesVacancyAnalytics(request({ host: "localhost:3100" }))).toBe(
      true,
    );
  });

  it("excludes a browser carrying the opt-out cookie", () => {
    useProductionEnvironment();

    expect(
      excludesVacancyAnalytics(
        request({
          host: "www.chiholiu.com",
          cookie: `${ANALYTICS_EXCLUSION_COOKIE}=1`,
        }),
      ),
    ).toBe(true);
  });

  it("allows production traffic without an exclusion signal", () => {
    useProductionEnvironment();

    expect(
      excludesVacancyAnalytics(request({ host: "www.chiholiu.com" })),
    ).toBe(false);
  });

  it("honors preview, loopback and do-not-track exclusions", () => {
    useProductionEnvironment();
    process.env.VERCEL_ENV = "preview";
    expect(
      excludesVacancyAnalytics(request({ host: "www.chiholiu.com" })),
    ).toBe(true);

    delete process.env.VERCEL_ENV;
    expect(excludesVacancyAnalytics(request({ host: "127.0.0.1" }))).toBe(true);
    expect(
      excludesVacancyAnalytics(request({ host: "www.chiholiu.com", dnt: "1" })),
    ).toBe(true);
  });
});

describe("vacancy usage persistence", () => {
  const productionRequest = request({ host: "www.chiholiu.com" });

  it("does not write when server-side credentials are unavailable", async () => {
    useProductionEnvironment();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const fetchSpy = jest.spyOn(global, "fetch");

    await expect(
      recordVacancyUsage(productionRequest, {
        eventName: "vacancy_match_succeeded",
        extractionMode: "ai",
        requirementsCount: 4,
        matchesCount: 2,
      }),
    ).resolves.toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("stores successful matches without sending vacancy text", async () => {
    useProductionEnvironment();
    process.env.SUPABASE_URL = "https://database.example/";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    const fetchSpy = jest
      .spyOn(global, "fetch")
      .mockResolvedValue({ ok: true, status: 201 } as Response);

    await expect(
      recordVacancyUsage(productionRequest, {
        eventName: "vacancy_match_succeeded",
        extractionMode: "keywords",
        requirementsCount: 5,
        matchesCount: 3,
      }),
    ).resolves.toBe(true);

    expect(fetchSpy).toHaveBeenCalledWith(
      "https://database.example/rest/v1/vacancy_match_events",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          event_name: "vacancy_match_succeeded",
          extraction_mode: "keywords",
          requirements_count: 5,
          matches_count: 3,
          failure_category: null,
          failure_phase: null,
        }),
      }),
    );
  });

  it("stores a bounded failure category and phase", async () => {
    useProductionEnvironment();
    process.env.SUPABASE_URL = "https://database.example";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    const fetchSpy = jest
      .spyOn(global, "fetch")
      .mockResolvedValue({ ok: true, status: 201 } as Response);

    await expect(
      recordVacancyUsage(productionRequest, {
        eventName: "vacancy_match_failed",
        failureCategory: "provider_unavailable",
        failurePhase: "extraction",
      }),
    ).resolves.toBe(true);

    expect(JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body))).toEqual({
      event_name: "vacancy_match_failed",
      extraction_mode: null,
      requirements_count: null,
      matches_count: null,
      failure_category: "provider_unavailable",
      failure_phase: "extraction",
    });
  });

  it("fails closed and emits structured diagnostics when storage fails", async () => {
    useProductionEnvironment();
    process.env.SUPABASE_URL = "https://database.example";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    jest
      .spyOn(global, "fetch")
      .mockResolvedValue({ ok: false, status: 503 } as Response);
    const errorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    await expect(
      recordVacancyUsage(productionRequest, {
        eventName: "vacancy_match_failed",
        failureCategory: "unknown",
        failurePhase: "matching",
      }),
    ).resolves.toBe(false);

    expect(errorSpy).toHaveBeenCalledWith(
      JSON.stringify({
        event: "vacancy_analytics_failure",
        category: "Error",
      }),
    );
  });
});
