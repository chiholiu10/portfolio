import styled from "styled-components";
import Image from "next/image";

export const PortfolioImage = styled(Image).attrs({ className: "ui-img" })`
  max-inline-size: 100%;
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: row;
  aspect-ratio: 16 / 9;
`;

export const PortfolioBlock = styled.div.attrs({ className: "ui-div" })`
  position: relative;
  max-inline-size: 100%;
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: row;
  margin: 0;
  aspect-ratio: 16 / 9;
`;

export const PortfolioCard = styled.article.attrs({ className: "ui-article" })<{
  $isDeemphasized?: boolean;
  $isHighlighted?: boolean;
}>`
  box-sizing: border-box;
  overflow: hidden;
  width: 100%;
  margin: 0;
  border-radius: 12px;
  outline: 1px solid
    ${({ $isHighlighted }) =>
      $isHighlighted ? "rgba(var(--accent-rgb), 0.34)" : "transparent"};
  background: ${({ $isHighlighted }) =>
    $isHighlighted ? "rgba(255, 255, 255, 0.72)" : "transparent"};
  box-shadow: ${({ $isHighlighted }) =>
    $isHighlighted ? "0 18px 48px rgba(var(--accent-rgb), 0.12)" : "none"};
  opacity: ${({ $isDeemphasized }) => ($isDeemphasized ? 0.56 : 1)};
  transform: ${({ $isHighlighted }) =>
    $isHighlighted ? "translateY(-4px)" : "translateY(0)"};
  transition:
    opacity 420ms ease,
    transform 520ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 420ms ease,
    outline-color 420ms ease;

  &:focus-visible,
  &:target {
    outline: 3px solid var(--accent);
    outline-offset: 5px;
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const PortfolioCardFooter = styled.div.attrs({ className: "ui-div" })`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 16px 12px;
  :where(.ui-h3) {
    min-width: 0;
    user-select: text;
    cursor: text;
    margin: 0;
    color: var(--text-heading);
    font-size: 15px;
    font-weight: 650;
    line-height: 1.3;
  }
`;

export const EvidenceBadge = styled.span.attrs({ className: "ui-span" })`
  position: absolute;
  inset-block-start: 12px;
  inset-inline-start: 12px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 999px;
  background: rgba(18, 39, 58, 0.82);
  backdrop-filter: blur(12px);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;

  .evidence-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #81ead0;
    box-shadow: 0 0 0 4px rgba(129, 234, 208, 0.15);
  }
`;

export const EvidenceRequirements = styled.span.attrs({
  className: "ui-span",
})`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  .evidence-requirement {
    overflow: hidden;
    max-inline-size: 22ch;
    padding: 4px 7px;
    border-radius: 999px;
    background: rgba(var(--accent-rgb), 0.1);
    color: var(--accent);
    font-size: 10px;
    font-weight: 650;
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
