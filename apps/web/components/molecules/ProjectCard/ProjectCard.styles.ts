import styled from "styled-components";
import Image from "next/image";

export const PortfolioImage = styled(Image).attrs({ className: "ui-img" })`
  max-inline-size: 100%;
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: row;
  aspect-ratio: 16 / 9;
  transition: filter 500ms ease;
`;

export const PortfolioBlock = styled.div.attrs({ className: "ui-div" })<{
  $visualEffect?: "cinematic" | "none";
}>`
  position: relative;
  isolation: isolate;
  max-inline-size: 100%;
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: row;
  margin: 0;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: transparent;

  ${({ $visualEffect }) =>
    $visualEffect === "cinematic" &&
    `
      border-radius: 24px;
      border: 0;
      background: #101a2c;
      box-shadow: none;

      .ui-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 24px;
        filter: brightness(0.98) saturate(1.04) contrast(1.02);
        -webkit-mask-image: linear-gradient(
          to bottom,
          #000 0 70%,
          rgba(0, 0, 0, 0.94) 84%,
          rgba(0, 0, 0, 0.74) 100%
        );
        mask-image: linear-gradient(
          to bottom,
          #000 0 70%,
          rgba(0, 0, 0, 0.94) 84%,
          rgba(0, 0, 0, 0.74) 100%
        );
        transform: scale(1);
        transform-origin: left top;
      }

      &::before {
        content: "";
        position: absolute;
        z-index: 2;
        inset: 0;
        border-radius: 24px;
        background: linear-gradient(
          to bottom,
          transparent 48%,
          rgba(6, 13, 25, 0.12) 68%,
          rgba(6, 13, 25, 0.82) 100%
        );
        pointer-events: none;
      }

      &::after {
        --neon-border-angle: 0deg;

        content: "";
        position: absolute;
        z-index: 3;
        inset: 0;
        border-radius: 24px;
        padding: 1px;
        background: conic-gradient(
          from var(--neon-border-angle),
          rgba(72, 112, 255, 0.2),
          rgba(72, 112, 255, 0.2) 68%,
          #4d78ff 78%,
          #7ce7ff 85%,
          #ffffff 89%,
          #7ce7ff 93%,
          rgba(72, 112, 255, 0.2) 100%
        );
        -webkit-mask:
          linear-gradient(#000 0 0) content-box,
          linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        filter: drop-shadow(0 0 5px rgba(82, 176, 255, 0.72));
        opacity: 0;
        animation: neon-border-trace 4.8s linear infinite;
        animation-play-state: paused;
        transition: opacity 240ms ease;
        pointer-events: none;
      }

      @media (hover: hover) and (pointer: fine) {
        &:hover .ui-img {
          filter: brightness(1.06) saturate(1.1) contrast(1.02);
        }

        &:hover::after {
          opacity: 1;
          animation-play-state: running;
        }
      }

      @property --neon-border-angle {
        syntax: "<angle>";
        inherits: false;
        initial-value: 0deg;
      }

      @keyframes neon-border-trace {
        to {
          --neon-border-angle: 360deg;
        }
      }
    `}
`;

export const PortfolioCard = styled.article.attrs({ className: "ui-article" })<{
  $isDeemphasized?: boolean;
  $isHighlighted?: boolean;
  $visualEffect?: "cinematic" | "none";
}>`
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  width: 100%;
  margin: 0;
  border-radius: 24px;
  outline: 1px solid
    ${({ $isHighlighted }) =>
      $isHighlighted ? "rgba(var(--accent-rgb), 0.34)" : "transparent"};
  background: ${({ $isHighlighted }) =>
    $isHighlighted ? "rgba(var(--accent-rgb), 0.08)" : "transparent"};
  box-shadow: ${({ $isHighlighted }) =>
    $isHighlighted ? "0 18px 48px rgba(var(--accent-rgb), 0.12)" : "none"};
  opacity: ${({ $isDeemphasized }) => ($isDeemphasized ? 0.56 : 1)};
  transition:
    opacity 420ms ease,
    box-shadow 420ms ease,
    outline-color 420ms ease;

  :where(.ui-a) {
    color: inherit;
    text-decoration: none;
  }

  &:focus-visible,
  &:target {
    outline: 3px solid var(--accent);
    outline-offset: 5px;
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    .ui-img {
      transition: none;
    }

    ${PortfolioBlock}::after {
      animation: none;
    }
  }
`;

export const PortfolioCardFooter = styled.div.attrs({ className: "ui-div" })`
  position: absolute;
  z-index: 4;
  inset-inline: 0;
  inset-block-end: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 18px;
  pointer-events: none;
  :where(.ui-h3) {
    min-width: 0;
    user-select: text;
    cursor: text;
    margin: 0;
    color: var(--text-heading);
    font-size: 15px;
    font-weight: 650;
    line-height: 1.3;
    text-shadow: 0 2px 14px rgba(0, 0, 0, 0.72);
  }
`;

export const EvidenceBadge = styled.span.attrs({ className: "ui-span" })`
  position: absolute;
  z-index: 4;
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
