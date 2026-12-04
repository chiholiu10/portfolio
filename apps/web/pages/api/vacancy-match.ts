import { randomUUID } from "node:crypto";
import {
  requestMatcher,
  matcherFailureCategory,
  matcherEndpoint,
} from "@/lib/matcher-service";
import type { NextApiRequest, NextApiResponse } from "next";
import {
  matchResponseSchema,
  matcherServiceResponseSchema,
  vacancyRequestSchema,
} from "@portfolio/matcher-contracts";
import { loadPortfolioSection } from "@/lib/contentful/portfolio";
import { hashValue, maskSensitiveContent } from "@/lib/career-agent/privacy";
import { consumeDistributedRateLimit } from "@/lib/career-agent/rate-limit";
import { buildRequirementAnalysis } from "@/lib/vacancy-match-explanation";
import { HTTP_STATUS } from "@/lib/http/status";
import { recordVacancyUsage } from "@/lib/analytics/vacancy-usage";
import {
  getTrustedClientAddress,
  isAllowedRequestOrigin,
} from "@/lib/api/request-security";

export const config = { api: { bodyParser: { sizeLimit: "16kb" } } };
const localRequests = new Map<string, number>();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const requestId = randomUUID();
  res.setHeader("X-Request-ID", requestId);
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res
      .status(HTTP_STATUS.METHOD_NOT_ALLOWED)
      .json({ error: "Use POST." });
  }
  if (!isAllowedRequestOrigin(req, "VACANCY_ALLOWED_ORIGINS")) {
    return res
      .status(HTTP_STATUS.FORBIDDEN)
      .json({ error: "This request is not allowed." });
  }
  const parsed = vacancyRequestSchema.safeParse(req.body);
  if (!parsed.success)
    return res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ error: "Paste a vacancy containing 40 to 8,000 characters." });
  const serviceUrl = process.env.MATCHER_API_URL;
  const token = process.env.MATCHER_API_TOKEN;
  if (!serviceUrl || !token)
    return res
      .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
      .json({ error: "The vacancy matcher has not been configured yet." });
  let phase = "configuration";
  try {
    const requiresPublicHttps =
      process.env.NODE_ENV === "production" &&
      process.env.MATCHER_ALLOW_PRIVATE_HTTP !== "true";
    const endpoint = matcherEndpoint(serviceUrl, requiresPublicHttps);
    phase = "rate_limit";
    if (process.env.NODE_ENV === "production") {
      const address = getTrustedClientAddress(req);
      const secret = process.env.CAREER_AGENT_HASH_SECRET;
      if (!secret) throw new Error("Rate limiting is not configured");
      const addressHash = await hashValue(String(address), secret);
      const [clientLimit, globalLimit] = await Promise.all([
        consumeDistributedRateLimit(`vacancy:${addressHash}`, 5, 60_000),
        consumeDistributedRateLimit("vacancy:global", 120, 60_000),
      ]);
      if (!clientLimit.allowed || !globalLimit.allowed) {
        res.setHeader(
          "Retry-After",
          Math.max(
            clientLimit.retryAfterSeconds,
            globalLimit.retryAfterSeconds,
          ),
        );
        return res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
          error: "Please wait and try again in one minute.",
        });
      }
    } else {
      const now = Date.now();
      for (const [key, time] of localRequests)
        if (now - time > 60_000) localRequests.delete(key);
      const key = req.socket.remoteAddress || "local";
      if (now - (localRequests.get(key) || 0) < 2000)
        return res
          .status(HTTP_STATUS.TOO_MANY_REQUESTS)
          .json({ error: "Please wait before running another analysis." });
      localRequests.set(key, now);
    }
    phase = "contentful";
    const section = await loadPortfolioSection();
    const projects = section.arrays.projects
      .filter((project) => !project.archived && project.caseStudy)
      .map((project) => {
        const study = project.caseStudy!;
        return {
          id: project.id,
          title: project.title,
          summary: [
            study.summary || study.overview || study.contribution || "",
            ...(study.additionalProjects || []).map(
              (additional) => `${additional.title}: ${additional.overview}`,
            ),
          ]
            .filter(Boolean)
            .join(" "),
          claims: study.verifiedClaims || [],
        };
      });
    phase = "matcher";
    const response = await requestMatcher(
      endpoint,
      token,
      JSON.stringify({
        vacancy: maskSensitiveContent(parsed.data.vacancy),
        projects,
      }),
      requestId,
    );
    if (response.status === 503) {
      const failure = await response.json().catch(() => null);
      if (failure?.code === "MATCHER_BUSY") {
        res.setHeader("Retry-After", "5");
        return res
          .status(HTTP_STATUS.SERVICE_UNAVAILABLE)
          .json({ code: "MATCHER_BUSY" });
      }
    }
    if (!response.ok) throw new Error("Matcher unavailable");
    const result = matcherServiceResponseSchema.parse(await response.json());
    const allowed = new Map(projects.map((project) => [project.id, project]));
    result.matches = result.matches
      .filter((match) => allowed.has(match.id))
      .map((match) => ({
        ...match,
        title: allowed.get(match.id)!.title,
        evidence: allowed.get(match.id)!.summary,
        skills: match.skills.filter((skill) =>
          result.requirements.includes(skill),
        ),
        transferableSkills: (match.transferableSkills || []).filter((item) =>
          result.requirements.includes(item.requirement),
        ),
      }));
    const requirementAnalysis = buildRequirementAnalysis(
      result,
      allowed,
      section.arrays.candidateProfile,
    );
    result.missing = requirementAnalysis
      .filter((item) => item.status === "missing")
      .map((item) => item.requirement);
    const responseBody = matchResponseSchema.parse({
      ...result,
      requirementAnalysis,
    });
    await recordVacancyUsage(req, {
      eventName: "vacancy_match_succeeded",
      extractionMode: result.mode,
      requirementsCount: result.requirements.length,
      matchesCount: result.matches.length,
    });
    return res.status(HTTP_STATUS.OK).json(responseBody);
  } catch (error) {
    const category = matcherFailureCategory(error);
    console.error(
      JSON.stringify({
        event: "vacancy_match_failure",
        requestId,
        category,
        phase,
      }),
    );
    await recordVacancyUsage(req, {
      eventName: "vacancy_match_failed",
      failureCategory: category,
      failurePhase: phase,
    });
    return res.status(HTTP_STATUS.SERVICE_UNAVAILABLE).json({
      error: "The vacancy could not be analysed. Please try again later.",
    });
  }
}
