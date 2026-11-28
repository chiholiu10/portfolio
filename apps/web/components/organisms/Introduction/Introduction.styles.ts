import { breakpoint } from "@/styles/Breakpoint";
import styled from "styled-components";
import { DisplayFlex } from "@/styles/General.styles";

export const IntroGrid = styled(DisplayFlex)`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-rows: auto;
  gap: 0;
  padding-bottom: 0;
  align-items: stretch;
  overflow: hidden;
  border: 1px solid rgba(120, 167, 255, 0.2);
  border-radius: 24px;
  background:
    radial-gradient(
      circle at 92% 0%,
      rgba(var(--accent-rgb), 0.12),
      transparent 34%
    ),
    rgba(12, 22, 38, 0.68);
  box-shadow:
    0 24px 70px rgba(0, 0, 0, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  > :where(.ui-article):last-child {
    border-bottom: 0;
  }
  ${breakpoint.lg`
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    gap: 0;
    padding-bottom: 0;
    border-radius: 28px;

    > :where(.ui-article):last-child {
      border-right: 0;
    }
  `}
`;

export const IntroBlock = styled.article.attrs({ className: "ui-article" })<{
  $index: number;
}>`
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  width: 100%;
  height: 100%;
  min-height: 220px;
  padding: 28px 24px 32px;
  overflow: hidden;
  border: 0;
  border-bottom: 1px solid var(--border-subtle);
  background: transparent;
  box-shadow: none;

  &:hover {
    background: linear-gradient(
      145deg,
      rgba(var(--accent-rgb), 0.08),
      transparent 58%
    );
  }

  ${breakpoint.lg`
    min-height: 300px;
    padding: 34px 28px 38px;
    border-right: 1px solid var(--border-subtle);
    border-bottom: 0;
    transition: background 300ms ease;
  `}

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const ValueIcon = styled.span.attrs({ className: "ui-span" })`
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  margin-bottom: 44px;
  border: 1px solid rgba(114, 184, 255, 0.34);
  border-radius: 12px;
  color: #8ec8ff;
  background: rgba(var(--accent-rgb), 0.08);
  box-shadow:
    0 0 28px rgba(var(--accent-rgb), 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);

  :where(.ui-svg) {
    width: 23px;
    height: 23px;
  }
`;

export const IntroBlockCenter = styled.div.attrs({ className: "ui-div" })`
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-rows: minmax(2.5em, auto) minmax(5em, auto);
  gap: 12px;
  width: 100%;
  margin-top: 0;
  ${breakpoint.lg`
    gap: 18px;
  `}
`;

export const IntroSubTitle = styled.p.attrs({ className: "ui-p" })`
  margin: 0;
  color: var(--text-muted);
  font-size: var(--font-label);
  font-weight: 750;
  line-height: 1.25;
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

export const IntroTitle = styled.h3.attrs({ className: "ui-h3" })`
  margin: 0;
  color: var(--text-heading);
  font-size: var(--font-subheading);
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.25;
  ${breakpoint.lg`
    max-inline-size: 20ch;
  `}
`;
