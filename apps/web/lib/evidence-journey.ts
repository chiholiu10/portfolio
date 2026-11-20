import type { VacancyMatch } from "@portfolio/matcher-contracts";

export type ProjectEvidenceSummary = {
  projectId: string;
  projectTitle: string;
  requirements: string[];
  transferableCount: number;
  verifiedCount: number;
};

export type EvidenceJourney = {
  projects: ProjectEvidenceSummary[];
  supportedRequirementCount: number;
};

export const createEvidenceJourney = (
  result: VacancyMatch,
): EvidenceJourney | null => {
  const projects = new Map<string, ProjectEvidenceSummary>();
  let supportedRequirementCount = 0;

  result.requirementAnalysis.forEach((analysis) => {
    if (analysis.status !== "verified" && analysis.status !== "transferable") {
      return;
    }

    supportedRequirementCount += 1;

    analysis.evidence.forEach((evidence) => {
      const current = projects.get(evidence.projectId) ?? {
        projectId: evidence.projectId,
        projectTitle: evidence.projectTitle,
        requirements: [],
        transferableCount: 0,
        verifiedCount: 0,
      };

      if (!current.requirements.includes(analysis.requirement)) {
        current.requirements.push(analysis.requirement);
      }

      if (evidence.level === "verified") current.verifiedCount += 1;
      if (evidence.level === "transferable") current.transferableCount += 1;
      projects.set(evidence.projectId, current);
    });
  });

  if (!projects.size) return null;

  return {
    supportedRequirementCount,
    projects: [...projects.values()].sort(
      (left, right) =>
        right.verifiedCount - left.verifiedCount ||
        right.transferableCount - left.transferableCount ||
        left.projectTitle.localeCompare(right.projectTitle),
    ),
  };
};
