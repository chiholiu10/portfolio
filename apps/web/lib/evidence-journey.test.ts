import { createEvidenceJourney } from "@/lib/evidence-journey";
import type { VacancyMatch } from "@portfolio/matcher-contracts";
import { describe, expect, it } from "@jest/globals";

const createResult = (
  requirementAnalysis: VacancyMatch["requirementAnalysis"],
): VacancyMatch => ({
  matches: [],
  missing: [],
  mode: "ai",
  requirementAnalysis,
  requirementDetails: [],
  requirements: requirementAnalysis.map((item) => item.requirement),
});

describe("createEvidenceJourney", () => {
  it("groups requirements by project and ranks verified evidence first", () => {
    const journey = createEvidenceJourney(
      createResult([
        {
          confidence: 95,
          evidence: [
            {
              excerpt: "React evidence",
              level: "verified",
              projectId: "momants-ai-agent",
              projectTitle: "Momants.ai Agent",
              relevance: "Direct React implementation",
            },
          ],
          requirement: "React",
          status: "verified",
        },
        {
          confidence: 85,
          evidence: [
            {
              excerpt: "API evidence",
              level: "verified",
              projectId: "ai-vacancy-matcher",
              projectTitle: "AI Vacancy Matcher",
              relevance: "Direct API implementation",
            },
            {
              excerpt: "Related API evidence",
              level: "transferable",
              projectId: "momants-ai-agent",
              projectTitle: "Momants.ai Agent",
              relevance: "Related integration work",
            },
          ],
          requirement: "APIs",
          status: "verified",
        },
      ]),
    );

    expect(journey).toEqual({
      projects: [
        {
          projectId: "momants-ai-agent",
          projectTitle: "Momants.ai Agent",
          requirements: ["React", "APIs"],
          transferableCount: 1,
          verifiedCount: 1,
        },
        {
          projectId: "ai-vacancy-matcher",
          projectTitle: "AI Vacancy Matcher",
          requirements: ["APIs"],
          transferableCount: 0,
          verifiedCount: 1,
        },
      ],
      supportedRequirementCount: 2,
    });
  });

  it("returns null when no portfolio evidence supports the vacancy", () => {
    expect(
      createEvidenceJourney(
        createResult([
          {
            confidence: 0,
            evidence: [],
            requirement: "AWS",
            status: "missing",
          },
        ]),
      ),
    ).toBeNull();
  });
});
