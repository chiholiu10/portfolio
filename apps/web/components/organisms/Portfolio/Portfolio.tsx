import { breakpoint } from "@/styles/Breakpoint";
import styled from "styled-components";
import type { HomeSections } from "@/lib/content-model";
import { SectionHeading } from "@/components/molecules/SectionHeading/SectionHeading";
import { createPortfolioProjects } from "@/lib/portfolio-projects";
import { ComponentSection } from "@/styles/General.styles";
import { StaggerItem, StaggerGroup } from "@/components/atoms/Motion";
import { ProjectCard } from "@/components/molecules/ProjectCard/ProjectCard";
import type { EvidenceJourney } from "@/lib/evidence-journey";

const PortfolioSection = styled(ComponentSection)`
  min-height: auto;
  padding-bottom: 64px;
`;
const PortfolioGrid = styled.div.attrs({ className: "ui-div" })`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  width: calc(100% - 40px);
  margin: 0 auto;
  > :where(.ui-div) {
    min-width: 0;
  }
  ${breakpoint.sm`
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px;
  `}
  ${breakpoint.xl`
    width: min(1120px, calc(100% - 64px));
  `}
  ${breakpoint.xxl`
    grid-template-columns: repeat(3, minmax(0, 1fr));
  `}
`;

const EvidenceJourneyBar = styled.div.attrs({ className: "ui-div" })`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: calc(100% - 40px);
  margin: 0 auto 32px;
  padding: 18px;
  border: 1px solid rgba(var(--accent-rgb), 0.24);
  border-radius: 18px;
  background:
    radial-gradient(
      circle at 90% 0%,
      rgba(var(--accent-rgb), 0.12),
      transparent 42%
    ),
    rgba(255, 255, 255, 0.88);
  box-shadow: 0 16px 46px rgba(20, 33, 61, 0.06);

  .evidence-journey-copy {
    display: grid;
    gap: 5px;
  }

  .evidence-journey-eyebrow {
    margin: 0;
    color: var(--accent);
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .evidence-journey-title {
    color: var(--text-heading);
    font-size: 16px;
    line-height: 1.4;
  }

  .evidence-journey-description {
    margin: 0;
    color: var(--text-body);
    font-size: 13px;
    line-height: 1.6;
  }

  .evidence-journey-reset {
    align-self: flex-start;
    min-height: 40px;
    padding: 9px 14px;
    border: 1px solid rgba(var(--accent-rgb), 0.32);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.82);
    color: var(--accent);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  .evidence-journey-reset:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  ${breakpoint.sm`
    flex-direction: row;
    align-items: center;
    justify-content: space-between;

    .evidence-journey-reset {
      flex: 0 0 auto;
      align-self: center;
    }
  `}

  ${breakpoint.xl`
    width: min(1120px, calc(100% - 64px));
  `}
`;

type PortfolioProps = {
  data: HomeSections["portfolio"];
  evidenceJourney?: EvidenceJourney | null;
  onClearEvidenceJourney?: () => void;
};

export const Portfolio = ({
  data,
  evidenceJourney,
  onClearEvidenceJourney,
}: PortfolioProps) => {
  const { section } = data;

  if (!section) {
    return null;
  }

  const { title, subtitle, extraText, array, arrays } = section;
  const projects = createPortfolioProjects(array, arrays);
  const evidenceByProject = new Map(
    evidenceJourney?.projects.map((project) => [project.projectId, project]) ??
      [],
  );
  const evidenceRank = new Map(
    evidenceJourney?.projects.map((project, index) => [
      project.projectId,
      index,
    ]) ?? [],
  );
  const orderedProjects = evidenceJourney
    ? projects
        .map((project, originalIndex) => ({ originalIndex, project }))
        .sort((left, right) => {
          const leftRank = evidenceRank.get(left.project.id);
          const rightRank = evidenceRank.get(right.project.id);
          if (leftRank !== undefined && rightRank !== undefined) {
            return leftRank - rightRank;
          }
          if (leftRank !== undefined) return -1;
          if (rightRank !== undefined) return 1;
          return left.originalIndex - right.originalIndex;
        })
        .map(({ project }) => project)
    : projects;

  return (
    <PortfolioSection id="portfolio" className="portfolioComponent">
      <SectionHeading
        id="portfolio-section"
        title={title}
        subtitle={subtitle}
        eyebrow={section.eyebrow}
      />
      {evidenceJourney && (
        <EvidenceJourneyBar role="status" aria-live="polite">
          <div className="evidence-journey-copy">
            <p className="evidence-journey-eyebrow">
              Personalized evidence path
            </p>
            <strong className="evidence-journey-title">
              {evidenceJourney.projects.length} relevant projects moved to the
              front
            </strong>
            <p className="evidence-journey-description">
              Supporting {evidenceJourney.supportedRequirementCount} assessed
              vacancy requirements with published portfolio evidence.
            </p>
          </div>
          {onClearEvidenceJourney && (
            <button
              className="evidence-journey-reset"
              type="button"
              onClick={onClearEvidenceJourney}
            >
              Reset portfolio order
            </button>
          )}
        </EvidenceJourneyBar>
      )}
      <StaggerGroup>
        <PortfolioGrid aria-label="Portfolio projects">
          {orderedProjects.map((project, index) => (
            <StaggerItem key={project.id} index={index} layout>
              <ProjectCard
                project={project}
                extraText={extraText}
                evidence={evidenceByProject.get(project.id)}
                isEvidenceJourneyActive={Boolean(evidenceJourney)}
              />
            </StaggerItem>
          ))}
        </PortfolioGrid>
      </StaggerGroup>
    </PortfolioSection>
  );
};
