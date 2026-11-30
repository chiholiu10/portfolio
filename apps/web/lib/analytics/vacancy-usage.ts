import type { NextApiRequest } from "next";

export const ANALYTICS_EXCLUSION_COOKIE = "portfolio_analytics_excluded";

type VacancyUsageEvent =
  | {
      eventName: "vacancy_match_succeeded";
      extractionMode: "ai" | "keywords";
      requirementsCount: number;
      matchesCount: number;
    }
  | {
      eventName: "vacancy_match_failed";
      failureCategory: string;
      failurePhase: string;
    };

const cookieValue = (req: NextApiRequest, name: string) =>
  req.headers.cookie
    ?.split(";")
    .map((part) => part.trim().split("="))
    .find(([key]) => key === name)?.[1];

const isLocalHost = (host: string) => {
  const hostname = host.split(":")[0]?.toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1";
};

export const excludesVacancyAnalytics = (req: NextApiRequest) =>
  process.env.NODE_ENV !== "production" ||
  process.env.VERCEL_ENV === "preview" ||
  process.env.VERCEL_ENV === "development" ||
  isLocalHost(String(req.headers.host || "")) ||
  req.headers.dnt === "1" ||
  cookieValue(req, ANALYTICS_EXCLUSION_COOKIE) === "1";

export const recordVacancyUsage = async (
  req: NextApiRequest,
  event: VacancyUsageEvent,
) => {
  if (excludesVacancyAnalytics(req)) return false;

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return false;

  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/vacancy_match_events`,
      {
        method: "POST",
        signal: AbortSignal.timeout(2_000),
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          event_name: event.eventName,
          extraction_mode:
            event.eventName === "vacancy_match_succeeded"
              ? event.extractionMode
              : null,
          requirements_count:
            event.eventName === "vacancy_match_succeeded"
              ? event.requirementsCount
              : null,
          matches_count:
            event.eventName === "vacancy_match_succeeded"
              ? event.matchesCount
              : null,
          failure_category:
            event.eventName === "vacancy_match_failed"
              ? event.failureCategory
              : null,
          failure_phase:
            event.eventName === "vacancy_match_failed"
              ? event.failurePhase
              : null,
        }),
      },
    );
    if (!response.ok)
      throw new Error(`Analytics write failed: ${response.status}`);
    return true;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "vacancy_analytics_failure",
        category: error instanceof Error ? error.name : "UnknownError",
      }),
    );
    return false;
  }
};
