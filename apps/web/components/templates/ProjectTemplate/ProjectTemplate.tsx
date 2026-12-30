import { responsiveImageSizes } from "@/styles/Breakpoint";
import { contentImageQuality } from "@/lib/image-delivery";
import {
  BrandOrbit,
  NavbarComponent,
  NavbarInnerBlock,
} from "@/components/organisms/Navbar/Navbar.styles";
import Head from "next/head";
import Link from "next/link";
import {
  ProjectContainer,
  ProjectNavigation,
  ImpactList,
  ArchitectureFigure,
  ProjectArchitectureSection,
  AdditionalProject,
  ProjectCopy,
  ProjectEvidence,
  ProjectHero,
  ProjectImage,
  ProjectMeta,
  ProjectPage,
  ProjectSection,
  ProjectVisual,
  TechnologyList,
} from "@/components/templates/ProjectTemplate/ProjectCase.styles";
import { ProjectCaseStudy } from "@/lib/portfolio-projects";

const CaseText = ({ text }: { text: string }) => (
  <ProjectCopy>
    {text.split(/\n\s*\n/).map((paragraph, index) => (
      <p className="ui-p" key={index}>
        {paragraph}
      </p>
    ))}
  </ProjectCopy>
);

export type ProjectTemplateProps = {
  project: {
    id: string;
    title: string;
    imageUrl: string;
    caseStudy: ProjectCaseStudy;
    indexable: boolean;
  };
};

export function ProjectTemplate({ project }: ProjectTemplateProps) {
  const { caseStudy } = project;
  const pageUrl = `https://www.chiholiu.com/project/${project.id}`;
  const title = `${project.title} Frontend Project | Chiho Liu`;
  const caseStudySchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${pageUrl}#case-study`,
    headline: title,
    description: caseStudy.summary,
    image: project.imageUrl,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    author: {
      "@type": "Person",
      "@id": "https://www.chiholiu.com/#person",
      name: "Chiho Liu",
      url: "https://www.chiholiu.com/",
    },
    about: caseStudy.technologies,
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta
          name="robots"
          content={
            project.indexable
              ? "index, follow, max-image-preview:large"
              : "noindex, follow"
          }
        />
        {caseStudy.summary && (
          <meta name="description" content={caseStudy.summary} />
        )}
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        {caseStudy.summary && (
          <meta property="og:description" content={caseStudy.summary} />
        )}
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={project.imageUrl} />
        <meta property="og:type" content="article" />
        {project.indexable && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(caseStudySchema).replace(/</g, "\\u003c"),
            }}
          />
        )}
      </Head>
      <NavbarComponent aria-label="Project navigation">
        <ProjectNavigation>
          <NavbarInnerBlock href="/" aria-label="Chiho Liu homepage">
            <BrandOrbit aria-hidden="true">CL</BrandOrbit>
            <span className="ui-span brand-copy">
              <span className="ui-span brand">Chiho Liu</span>
              <span className="ui-span role">Front-end × UX × AI</span>
            </span>
          </NavbarInnerBlock>
          <div className="ui-div nav-links">
            <Link className="ui-a" href="/">
              ← Homepage
            </Link>
            <Link className="ui-a" href="/#contact">
              Let’s talk
            </Link>
          </div>
        </ProjectNavigation>
      </NavbarComponent>
      <ProjectPage>
        <ProjectContainer>
          <ProjectHero>
            <h1 className="ui-h1">{project.title}</h1>
            {caseStudy.summary && <p className="ui-p">{caseStudy.summary}</p>}
            <ProjectMeta>
              {caseStudy.role && (
                <span className="ui-span">{caseStudy.role}</span>
              )}
              {caseStudy.period && (
                <span className="ui-span">{caseStudy.period}</span>
              )}
              {caseStudy.workScope && (
                <span className="ui-span">{caseStudy.workScope}</span>
              )}
            </ProjectMeta>
            {caseStudy.liveUrl && caseStudy.liveLabel && (
              <Link className="ui-a project-live-link" href={caseStudy.liveUrl}>
                {caseStudy.liveLabel}
              </Link>
            )}
          </ProjectHero>

          <ProjectVisual>
            <ProjectImage
              src={project.imageUrl}
              alt={`${project.title} frontend project interface`}
              width={1969}
              height={1211}
              sizes={responsiveImageSizes(
                { xl: "920px" },
                "calc(100vw - 40px)",
              )}
              quality={contentImageQuality}
              priority
            />
          </ProjectVisual>

          {caseStudy.businessValue && (
            <ProjectSection>
              <h2 className="ui-h2">Business value</h2>
              <CaseText text={caseStudy.businessValue} />
            </ProjectSection>
          )}
          {!!caseStudy.impact?.length && (
            <ProjectSection
              id={
                project.id === "ai-vacancy-matcher"
                  ? "evaluation-and-scope"
                  : undefined
              }
            >
              <h2 className="ui-h2">
                {project.id === "ai-vacancy-matcher"
                  ? "Evidence, evaluation and scope"
                  : "Project highlights"}
              </h2>
              <ImpactList>
                {caseStudy.impact.map((item) => (
                  <li className="ui-li" key={item.title}>
                    <h3 className="ui-h3">{item.title}</h3>
                    <p className="ui-p">{item.description}</p>
                  </li>
                ))}
              </ImpactList>
            </ProjectSection>
          )}
          {caseStudy.architecture && (
            <ProjectArchitectureSection>
              <h2 className="architecture-heading">
                {caseStudy.architecture.title}
              </h2>
              <p className="architecture-description">
                {caseStudy.architecture.description}
              </p>
              <ArchitectureFigure>
                <div className="architecture-group">
                  <p className="architecture-label">
                    {caseStudy.architecture.runtimeLabel}
                  </p>
                  <ol className="architecture-flow architecture-flow-runtime">
                    {caseStudy.architecture.runtimeSteps.map((step, index) => (
                      <li className="architecture-step" key={step.title}>
                        <span className="architecture-index" aria-hidden="true">
                          {index + 1}
                        </span>
                        <h3 className="architecture-step-title">
                          {step.title}
                        </h3>
                        <p className="architecture-step-copy">
                          {step.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="architecture-group">
                  <p className="architecture-label">
                    {caseStudy.architecture.qualityLabel}
                  </p>
                  <ol className="architecture-flow architecture-flow-quality">
                    {caseStudy.architecture.qualitySteps.map((step, index) => (
                      <li className="architecture-step" key={step.title}>
                        <span className="architecture-index" aria-hidden="true">
                          {index + 1}
                        </span>
                        <h3 className="architecture-step-title">
                          {step.title}
                        </h3>
                        <p className="architecture-step-copy">
                          {step.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
                <figcaption className="architecture-note">
                  {caseStudy.architecture.note}
                </figcaption>
              </ArchitectureFigure>
            </ProjectArchitectureSection>
          )}
          {!caseStudy.impact?.length &&
            caseStudy.result &&
            caseStudy.result !== caseStudy.businessValue && (
              <ProjectSection>
                <h2 className="ui-h2">Outcome</h2>
                <CaseText text={caseStudy.result} />
              </ProjectSection>
            )}
          {caseStudy.overview && (
            <ProjectSection>
              <h2 className="ui-h2">Overview</h2>
              <CaseText text={caseStudy.overview} />
            </ProjectSection>
          )}
          {!!caseStudy.securityControls?.length && (
            <ProjectSection>
              <h2 className="ui-h2">Security approach</h2>
              <ImpactList>
                {caseStudy.securityControls.map((control) => (
                  <li className="ui-li" key={control.title}>
                    <h3 className="ui-h3">{control.title}</h3>
                    <p className="ui-p">{control.description}</p>
                  </li>
                ))}
              </ImpactList>
            </ProjectSection>
          )}
          {caseStudy.problem && (
            <ProjectSection>
              <h2 className="ui-h2">The problem</h2>
              <CaseText text={caseStudy.problem} />
            </ProjectSection>
          )}
          {caseStudy.contribution && (
            <ProjectSection>
              <h2 className="ui-h2">My contribution</h2>
              <CaseText text={caseStudy.contribution} />
            </ProjectSection>
          )}
          {caseStudy.plannedWork && (
            <ProjectSection>
              <h2 className="ui-h2">Planned work</h2>
              <CaseText text={caseStudy.plannedWork} />
            </ProjectSection>
          )}
          {caseStudy.technologies?.length && (
            <ProjectSection>
              <h2 className="ui-h2">Tech stack</h2>
              <TechnologyList>
                {caseStudy.technologies.map((item) => (
                  <li className="ui-li" key={item}>
                    {item}
                  </li>
                ))}
              </TechnologyList>
            </ProjectSection>
          )}
          {caseStudy.additionalProjects?.map((item) => (
            <AdditionalProject key={item.title} aria-label={item.title}>
              <h2 className="ui-h2">{item.title}</h2>
              <p className="ui-p">{item.overview}</p>
              <ProjectSection>
                <h3 className="ui-h3">Business value</h3>
                <ImpactList>
                  {item.impact.map((impact) => (
                    <li className="ui-li" key={impact.title}>
                      <h4 className="ui-h4">{impact.title}</h4>
                      <p className="ui-p">{impact.description}</p>
                    </li>
                  ))}
                </ImpactList>
              </ProjectSection>
              <ProjectSection>
                <h3 className="ui-h3">My contribution</h3>
                <CaseText text={item.contribution} />
              </ProjectSection>
              <ProjectSection>
                <h3 className="ui-h3">Tech stack</h3>
                <TechnologyList>
                  {item.technologies.map((tech) => (
                    <li className="ui-li" key={tech}>
                      {tech}
                    </li>
                  ))}
                </TechnologyList>
              </ProjectSection>
            </AdditionalProject>
          ))}
          {caseStudy.evidence?.map((item) => (
            <ProjectEvidence key={item.imageUrl}>
              <ProjectImage
                src={item.imageUrl}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes={responsiveImageSizes(
                  { xl: "920px" },
                  "calc(100vw - 40px)",
                )}
                quality={contentImageQuality}
              />
              <figcaption className="ui-figcaption">{item.caption}</figcaption>
            </ProjectEvidence>
          ))}
        </ProjectContainer>
      </ProjectPage>
    </>
  );
}
