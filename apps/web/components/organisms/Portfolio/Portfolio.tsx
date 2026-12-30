import { breakpoint, mediaQuery } from "@/styles/Breakpoint";
import styled from "styled-components";
import type { HomeSections } from "@/lib/content-model";
import { SectionHeading } from "@/components/molecules/SectionHeading/SectionHeading";
import { createPortfolioProjects } from "@/lib/portfolio-projects";
import { ComponentSection } from "@/styles/General.styles";
import { ProjectCard } from "@/components/molecules/ProjectCard/ProjectCard";
import type { EvidenceJourney } from "@/lib/evidence-journey";
import { m } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { responsiveImageSizes } from "@/styles/Breakpoint";
import { contentImageQuality } from "@/lib/image-delivery";
import type {
  PortfolioProject,
  ProjectCaseStudy,
} from "@/lib/portfolio-projects";

const PortfolioSection = styled(ComponentSection)`
  --text-heading: #ffffff;
  --text-body: rgba(255, 255, 255, 0.76);

  min-height: auto;
  padding-bottom: 64px;
  background: transparent;
  color: var(--text-body);
`;
const PortfolioGrid = styled.div.attrs({ className: "ui-div" })`
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  width: calc(100% - 40px);
  margin: 0 auto;
  &::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: -80px -8%;
    background:
      radial-gradient(
        circle at 16% 18%,
        rgba(61, 127, 255, 0.14),
        transparent 26%
      ),
      radial-gradient(
        circle at 84% 48%,
        rgba(66, 196, 255, 0.09),
        transparent 30%
      ),
      radial-gradient(
        circle at 46% 82%,
        rgba(92, 89, 255, 0.1),
        transparent 34%
      );
    filter: blur(28px);
    pointer-events: none;
  }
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

const PortfolioGridItem = styled(m.div).attrs({ className: "ui-div" })`
  position: relative;
  z-index: 1;
  min-width: 0;
`;

const PreviewLayer = styled.div.attrs({ className: "ui-div" })`
  position: fixed;
  z-index: 1200;
  inset: 0;
  display: grid;
  grid-template-columns: 1fr auto;
`;

const PreviewBackdrop = styled.button.attrs({
  className: "ui-button",
  type: "button",
  tabIndex: -1,
  "aria-label": "Close project preview",
})`
  min-width: 0;
  padding: 0;
  border: 0;
  background: rgba(2, 7, 16, 0.48);
  backdrop-filter: blur(3px);
  cursor: default;
  animation: preview-backdrop-in 260ms ease both;

  @keyframes preview-backdrop-in {
    from {
      opacity: 0;
    }
  }
`;

const PreviewDrawer = styled.aside.attrs({ className: "ui-aside" })`
  box-sizing: border-box;
  width: min(720px, 70vw);
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100dvh;
  padding: 20px;
  overflow: hidden;
  border-inline-start: 1px solid rgba(120, 167, 255, 0.24);
  background:
    radial-gradient(
      circle at 100% 0,
      rgba(var(--accent-rgb), 0.22),
      transparent 32%
    ),
    #091322;
  box-shadow: -28px 0 80px rgba(0, 0, 0, 0.42);
  animation: preview-drawer-in 440ms cubic-bezier(0.22, 1, 0.36, 1) both;

  @keyframes preview-drawer-in {
    from {
      transform: translateX(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const PreviewHeader = styled.div.attrs({ className: "ui-div" })`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  .preview-link {
    display: inline-flex;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    flex: none;
    padding: 0 16px;
    border-radius: 10px;
    color: #fff;
    background: var(--accent);
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
  }
  .preview-link:focus-visible {
    outline: 3px solid #91caff;
    outline-offset: 3px;
  }

  :where(.ui-p) {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin: 0;
    color: var(--text-heading);
    font-size: var(--font-small);
    font-weight: 650;
  }
`;

const PreviewClose = styled.button.attrs({
  className: "ui-button",
  type: "button",
})`
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  place-items: center;
  padding: 0;
  border: 1px solid rgba(120, 167, 255, 0.28);
  border-radius: 12px;
  color: var(--text-heading);
  background: rgba(255, 255, 255, 0.06);
  font: inherit;
  font-size: 20px;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--text-eyebrow);
    outline-offset: 3px;
  }
`;

const DesktopPreviewSurface = styled.div.attrs({ className: "ui-div" })`
  position: relative;
  width: 100%;
  min-height: 0;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid rgba(120, 167, 255, 0.24);
  border-radius: 26px;
  background: #08101d;
  box-shadow:
    0 30px 70px rgba(0, 0, 0, 0.42),
    0 0 38px rgba(var(--accent-rgb), 0.14);
`;

const CasePreviewContent = styled.div.attrs({
  className: "ui-div project-preview-scroll",
  tabIndex: 0,
})`
  width: 100%;
  height: 100%;
  overflow-y: auto;
  border-radius: 25px;
  color: var(--text-body);
  background: #08101d;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  .preview-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 8;
    overflow: hidden;
    background: var(--surface-panel);
  }

  .preview-image {
    object-fit: cover;
  }

  .preview-copy {
    box-sizing: border-box;
    width: min(600px, calc(100% - 56px));
    margin: 0 auto;
    padding: 48px 0 64px;
  }

  .preview-eyebrow {
    margin: 0 0 10px;
    color: var(--text-eyebrow);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .preview-title {
    margin: 0 0 14px;
    color: var(--text-display);
    font-size: clamp(30px, 3vw, 44px);
    line-height: 1.08;
    letter-spacing: -0.04em;
  }

  .preview-summary,
  .preview-body {
    margin: 0;
    color: var(--text-body);
    font-size: 16px;
    line-height: 1.7;
  }

  .preview-meta,
  .preview-tech {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 18px 0 0;
  }

  .preview-pill {
    padding: 7px 10px;
    border: 1px solid rgba(120, 167, 255, 0.2);
    border-radius: 999px;
    color: #b9d3ff;
    background: rgba(var(--accent-rgb), 0.08);
    font-size: 11px;
    line-height: 1.2;
  }

  .preview-section {
    padding-top: 30px;
  }

  .preview-section-title {
    margin: 0 0 10px;
    color: var(--text-heading);
    font-size: 18px;
  }

  .preview-impact-list {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .preview-impact {
    padding: 14px;
    border: 1px solid rgba(120, 167, 255, 0.16);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.035);
  }

  .preview-impact-title {
    display: block;
    margin-bottom: 5px;
    color: var(--text-heading);
    font-size: 13px;
  }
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

type PreviewProject = PortfolioProject & { caseStudy: ProjectCaseStudy };

export const Portfolio = ({
  data,
  evidenceJourney,
  onClearEvidenceJourney,
}: PortfolioProps) => {
  const [previewProject, setPreviewProject] = useState<PreviewProject | null>(
    null,
  );
  const previewTrigger = useRef<HTMLAnchorElement | null>(null);
  const previewLayer = useRef<HTMLDivElement | null>(null);
  const { section } = data;

  const closePreview = useCallback(() => {
    setPreviewProject(null);
    requestAnimationFrame(() => previewTrigger.current?.focus());
  }, []);

  const openPreview = useCallback(
    (project: PortfolioProject, trigger: HTMLAnchorElement) => {
      const supportsDrawer = window.matchMedia(
        `${mediaQuery.lg} and (hover: hover) and (pointer: fine)`,
      ).matches;
      if (!supportsDrawer) return false;
      const definition = section?.arrays.projects.find(
        ({ id }) => id === project.id,
      );
      if (!definition) return false;
      previewTrigger.current = trigger;
      setPreviewProject({
        ...project,
        caseStudy: definition.caseStudy ?? {},
      });
      return true;
    },
    [section],
  );

  useEffect(() => {
    if (!previewProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePreview();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = previewLayer.current?.querySelectorAll<HTMLElement>(
        'button:not([tabindex="-1"]), .project-preview-scroll, .preview-link',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    requestAnimationFrame(() =>
      previewLayer.current
        ?.querySelector<HTMLElement>('button:not([tabindex="-1"])')
        ?.focus(),
    );
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closePreview, previewProject]);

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
      <PortfolioGrid aria-label="Portfolio projects">
        {orderedProjects.map((project) => (
          <PortfolioGridItem
            key={project.id}
            layout="position"
            transition={{
              layout: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            <ProjectCard
              project={project}
              extraText={extraText}
              evidence={evidenceByProject.get(project.id)}
              isEvidenceJourneyActive={Boolean(evidenceJourney)}
              visualEffect="cinematic"
              onProjectPreview={openPreview}
            />
          </PortfolioGridItem>
        ))}
      </PortfolioGrid>
      {previewProject && (
        <PreviewLayer ref={previewLayer}>
          <PreviewBackdrop onClick={closePreview} />
          <PreviewDrawer
            role="dialog"
            aria-modal="true"
            aria-label={`${previewProject.title} mobile project preview`}
          >
            <PreviewHeader>
              <p className="ui-p">{previewProject.title}</p>
              <a
                className="ui-a preview-link"
                href={`/project/${previewProject.id}`}
              >
                Open full case study
              </a>
              <PreviewClose
                aria-label="Close project preview"
                onClick={closePreview}
              >
                ×
              </PreviewClose>
            </PreviewHeader>
            <DesktopPreviewSurface>
              <CasePreviewContent
                aria-label={`${previewProject.title} case study preview`}
              >
                <div className="ui-div preview-cover">
                  <Image
                    className="ui-img preview-image"
                    src={previewProject.imageUrl}
                    alt={`${previewProject.title} project interface`}
                    fill
                    sizes={responsiveImageSizes({}, "374px")}
                    quality={contentImageQuality}
                  />
                </div>
                <article className="ui-article preview-copy">
                  <p className="ui-p preview-eyebrow">Project case preview</p>
                  <h2 className="ui-h2 preview-title">
                    {previewProject.title}
                  </h2>
                  {previewProject.caseStudy.summary && (
                    <p className="ui-p preview-summary">
                      {previewProject.caseStudy.summary}
                    </p>
                  )}
                  <div className="ui-div preview-meta">
                    {[
                      previewProject.caseStudy.role,
                      previewProject.caseStudy.period,
                      previewProject.caseStudy.workScope,
                    ]
                      .filter(Boolean)
                      .map((item) => (
                        <span className="ui-span preview-pill" key={item}>
                          {item}
                        </span>
                      ))}
                  </div>
                  {previewProject.caseStudy.businessValue && (
                    <section className="ui-section preview-section">
                      <h3 className="ui-h3 preview-section-title">
                        Business value
                      </h3>
                      <p className="ui-p preview-body">
                        {previewProject.caseStudy.businessValue}
                      </p>
                    </section>
                  )}
                  {!!previewProject.caseStudy.impact?.length && (
                    <section className="ui-section preview-section">
                      <h3 className="ui-h3 preview-section-title">
                        Project highlights
                      </h3>
                      <ul className="ui-ul preview-impact-list">
                        {previewProject.caseStudy.impact.map((item) => (
                          <li className="ui-li preview-impact" key={item.title}>
                            <strong className="ui-strong preview-impact-title">
                              {item.title}
                            </strong>
                            <p className="ui-p preview-body">
                              {item.description}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {previewProject.caseStudy.overview && (
                    <section className="ui-section preview-section">
                      <h3 className="ui-h3 preview-section-title">Overview</h3>
                      <p className="ui-p preview-body">
                        {previewProject.caseStudy.overview}
                      </p>
                    </section>
                  )}
                  {!!previewProject.caseStudy.technologies?.length && (
                    <section className="ui-section preview-section">
                      <h3 className="ui-h3 preview-section-title">
                        Tech stack
                      </h3>
                      <div className="ui-div preview-tech">
                        {previewProject.caseStudy.technologies.map((item) => (
                          <span className="ui-span preview-pill" key={item}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </article>
              </CasePreviewContent>
            </DesktopPreviewSurface>
          </PreviewDrawer>
        </PreviewLayer>
      )}
    </PortfolioSection>
  );
};
