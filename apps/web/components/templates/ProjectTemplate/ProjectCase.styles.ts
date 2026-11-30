import { breakpoint } from "@/styles/Breakpoint";
import styled from "styled-components";
import Image from "next/image";
import { NavbarInnerComponent } from "@/components/organisms/Navbar/Navbar.styles";

export const ProjectNavigation = styled(NavbarInnerComponent)`
  box-sizing: border-box;
  > :where(.ui-a) {
    color: var(--text-heading);
    font-size: var(--font-small);
    font-weight: 650;
    text-decoration: none;
  }
`;

export const ProjectPage = styled.main.attrs({ className: "ui-main" })`
  min-height: 100vh;
  color: var(--text-heading);
`;

export const ProjectContainer = styled.div.attrs({ className: "ui-div" })`
  box-sizing: border-box;
  width: calc(100% - 40px);
  margin: 0 auto;
  padding: 124px 0 100px;
  ${breakpoint.xl`
    width: min(1320px, calc(100% - 64px));
    padding-top: 156px;
  `}
`;

export const ProjectHero = styled.header.attrs({ className: "ui-header" })`
  max-inline-size: 920px;
  :where(.ui-h1) {
    margin: 0 0 28px;
    color: var(--text-display);
    font-size: var(--font-hero);
    font-weight: 600;
    line-height: 1.12;
    letter-spacing: -0.035em;
  }
  > :where(.ui-p) {
    max-inline-size: 58ch;
    margin: 0;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
  }
  .project-live-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    margin-top: 28px;
    padding: 0 24px;
    border: 1px solid var(--accent);
    border-radius: 8px;
    background: var(--accent);
    color: #fff;
    font-size: var(--font-small);
    font-weight: 650;
    text-decoration: none;
    transition:
      transform 220ms ease,
      background 220ms ease;
    &:hover {
      transform: translateY(-2px);
      background: var(--text-heading);
    }
    &:focus-visible {
      outline: 2px solid var(--text-heading);
      outline-offset: 4px;
    }
    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
`;

export const ProjectMeta = styled.div.attrs({ className: "ui-div" })`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  margin-top: 24px;
  color: var(--text-muted);
  font-size: var(--font-small);
  font-weight: 600;
  &:empty {
    display: none;
  }
`;

export const ProjectVisual = styled.div.attrs({ className: "ui-div" })`
  box-sizing: border-box;
  padding: 20px;
  overflow: hidden;
  width: min(100%, 920px);
  margin: 32px 0;
  border: 1px solid rgba(var(--accent-rgb), 0.12);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: 0 24px 60px rgba(20, 33, 61, 0.1);
  ${breakpoint.md`
    margin-top: 48px;
    margin-bottom: 48px;
    border-radius: 28px;
  `}
`;

export const ProjectImage = styled(Image).attrs({ className: "ui-img" })`
  border-radius: 10px;
  display: block;
  width: 100%;
  height: auto;
`;

export const ProjectSection = styled.section.attrs({ className: "ui-section" })`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  max-inline-size: 920px;
  padding: 28px 0;
  border-bottom: 1px solid rgba(var(--accent-rgb), 0.12);
  scroll-margin-top: 112px;
  :where(.ui-h2) {
    margin: 0;
    color: var(--text-display);
    font-size: var(--font-subheading);
    font-weight: 650;
    line-height: 1.4;
    letter-spacing: -0.02em;
  }
  :where(.ui-h3) {
    margin: 0;
    color: var(--text-heading);
    font-size: var(--font-subheading);
    font-weight: 650;
    line-height: 1.4;
    letter-spacing: -0.02em;
  }
  :where(.ui-p) {
    margin: 0;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
    max-inline-size: 65ch;
  }
  ${breakpoint.md`
    grid-template-columns: minmax(150px, 0.34fr) minmax(0, 1fr);
    gap: 34px;
    padding-top: 36px;
    padding-bottom: 36px;
  `}
`;

export const ProjectArchitectureSection = styled.section.attrs({
  className: "ui-section",
})`
  max-inline-size: 920px;
  padding: 36px 0;
  border-bottom: 1px solid rgba(var(--accent-rgb), 0.12);
  .architecture-heading {
    margin: 0 0 12px;
    color: var(--text-display);
    font-size: var(--font-subheading);
    font-weight: 650;
    line-height: 1.4;
    letter-spacing: -0.02em;
  }
  .architecture-description {
    margin: 0 0 28px;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
    max-inline-size: 65ch;
  }
`;

export const ArchitectureFigure = styled.figure.attrs({
  className: "ui-figure",
})`
  box-sizing: border-box;
  margin: 0;
  padding: 20px;
  border: 1px solid rgba(var(--accent-rgb), 0.18);
  border-radius: 20px;
  background:
    radial-gradient(
      circle at 12% 0%,
      rgba(var(--accent-rgb), 0.12),
      transparent 34%
    ),
    var(--surface);
  .architecture-group + .architecture-group {
    margin-top: 28px;
    padding-top: 28px;
    border-top: 1px solid rgba(var(--accent-rgb), 0.14);
  }
  .architecture-label {
    margin: 0 0 14px;
    color: var(--text-eyebrow);
    font-size: var(--font-label);
    font-weight: 650;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .architecture-flow {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .architecture-step {
    position: relative;
    min-inline-size: 0;
  }
  .architecture-step:not(:last-child)::after {
    position: absolute;
    top: calc(100% + 6px);
    left: 17px;
    width: 1px;
    height: 12px;
    background: rgba(var(--accent-rgb), 0.5);
    content: "";
  }
  .architecture-index {
    display: inline-grid;
    width: 34px;
    height: 34px;
    margin-bottom: 10px;
    place-items: center;
    border-radius: 50%;
    background: rgba(var(--accent-rgb), 0.14);
    color: var(--accent);
    font-size: var(--font-small);
    font-weight: 650;
  }
  .architecture-step-title {
    margin: 0 0 6px;
    color: var(--text-heading);
    font-size: var(--font-body);
    font-weight: 650;
    line-height: 1.35;
  }
  .architecture-step-copy {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-small);
    line-height: 1.6;
  }
  .architecture-note {
    margin: 24px 0 0;
    padding: 14px 16px;
    border-inline-start: 2px solid var(--accent);
    color: var(--text-body);
    background: rgba(var(--accent-rgb), 0.06);
    font-size: var(--font-small);
    line-height: 1.65;
  }
  ${breakpoint.md`
    padding: 28px;
    .architecture-flow-runtime {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      row-gap: 32px;
    }
    .architecture-flow-quality {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .architecture-step:not(:last-child)::after {
      top: 17px;
      left: calc(100% + 6px);
      width: 12px;
      height: 1px;
    }
  `}
`;

export const TechnologyList = styled.ul.attrs({ className: "ui-ul" })`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  :where(.ui-li) {
    padding: 9px 13px;
    border: 1px solid rgba(var(--accent-rgb), 0.14);
    border-radius: 10px;
    color: var(--accent);
    background: rgba(var(--accent-rgb), 0.05);
    font-size: var(--font-small);
    font-weight: 600;
  }
`;

export const ProjectEvidence = styled.figure.attrs({ className: "ui-figure" })`
  box-sizing: border-box;
  padding: 20px;
  max-inline-size: 920px;
  margin: 36px 0 0;
  overflow: hidden;
  border: 1px solid rgba(var(--accent-rgb), 0.12);
  border-radius: 18px;
  background: var(--surface);
  box-shadow: 0 16px 40px rgba(20, 33, 61, 0.07);
  :where(.ui-figcaption) {
    padding: 16px 0 0;
    color: var(--text-body);
    font-size: var(--font-small);
    line-height: 1.6;
  }
  ${breakpoint.md`
    border-radius: 24px;
    :where(.ui-figcaption) {
      padding-top: 18px;
    }
  `}
`;

export const ImpactList = styled.ul.attrs({ className: "ui-ul" })`
  display: grid;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
  :where(.ui-h3),
  :where(.ui-h4) {
    margin: 0 0 8px;
    color: var(--text-heading);
    font-size: var(--font-body);
    font-weight: 650;
    line-height: 1.5;
  }
`;

export const AdditionalProject = styled.section.attrs({
  className: "ui-section",
})`
  max-inline-size: 920px;
  margin-top: 64px;
  padding-top: 40px;
  border-top: 2px solid rgba(var(--accent-rgb), 0.2);
  > :where(.ui-h2) {
    margin: 0 0 20px;
    color: var(--text-display);
    font-size: var(--font-section);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.035em;
  }
  > :where(.ui-p) {
    max-inline-size: 65ch;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
  }
`;

export const ProjectCopy = styled.div.attrs({ className: "ui-div" })`
  min-width: 0;
  display: grid;
  gap: 18px;
`;
