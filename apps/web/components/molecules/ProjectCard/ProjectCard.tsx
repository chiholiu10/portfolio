import { responsiveImageSizes } from "@/styles/Breakpoint";
import Link from "next/link";
import type { PortfolioProject } from "@/lib/portfolio-projects";
import type { ProjectEvidenceSummary } from "@/lib/evidence-journey";
import { contentImageQuality } from "@/lib/image-delivery";
import {
  EvidenceBadge,
  EvidenceRequirements,
  PortfolioBlock,
  PortfolioCard as Card,
  PortfolioCardFooter,
  PortfolioImage,
} from "@/components/molecules/ProjectCard/ProjectCard.styles";

export const ProjectCard = ({
  project,
  evidence,
  isEvidenceJourneyActive = false,
  visualEffect = "none",
  onProjectPreview,
}: {
  project: PortfolioProject;
  extraText?: string | null;
  evidence?: ProjectEvidenceSummary;
  isEvidenceJourneyActive?: boolean;
  visualEffect?: "cinematic" | "none";
  onProjectPreview?: (
    project: PortfolioProject,
    trigger: HTMLAnchorElement,
  ) => boolean;
}) => {
  const requirementCount = evidence?.requirements.length ?? 0;

  return (
    <Card
      id={`portfolio-project-${project.id}`}
      tabIndex={-1}
      $isHighlighted={Boolean(evidence)}
      $isDeemphasized={isEvidenceJourneyActive && !evidence}
      $visualEffect={visualEffect}
    >
      <Link
        className="ui-a"
        href={`/project/${project.id}`}
        aria-label={`View ${project.title}`}
        style={{ display: "block" }}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }
          if (onProjectPreview?.(project, event.currentTarget)) {
            event.preventDefault();
          }
        }}
      >
        <PortfolioBlock $visualEffect={visualEffect}>
          <PortfolioImage
            src={project.imageUrl}
            alt={`${project.title} frontend project`}
            width={700}
            height={394}
            sizes={responsiveImageSizes(
              { xxxl: "358px", xxl: "30vw", sm: "46vw" },
              "calc(100vw - 40px)",
            )}
            quality={contentImageQuality}
            loading="lazy"
          />
          {evidence && (
            <EvidenceBadge>
              <span className="evidence-badge-dot" aria-hidden="true" />
              {requirementCount} matched{" "}
              {requirementCount === 1 ? "requirement" : "requirements"}
            </EvidenceBadge>
          )}
        </PortfolioBlock>
        <PortfolioCardFooter>
          <h3 className="ui-h3">{project.title}</h3>
          {evidence && (
            <EvidenceRequirements aria-label="Matched vacancy requirements">
              {evidence.requirements.slice(0, 2).map((requirement) => (
                <span className="evidence-requirement" key={requirement}>
                  {requirement}
                </span>
              ))}
              {evidence.requirements.length > 2 && (
                <span className="evidence-requirement">
                  +{evidence.requirements.length - 2}
                </span>
              )}
            </EvidenceRequirements>
          )}
        </PortfolioCardFooter>
      </Link>
    </Card>
  );
};
