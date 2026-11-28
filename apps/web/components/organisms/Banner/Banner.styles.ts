import { breakpoint } from "@/styles/Breakpoint";
import styled from "styled-components";
import { m } from "motion/react";

export const Hero = styled.section.attrs({ className: "ui-section" })`
  width: calc(100% - 40px);
  margin: 0 auto;
  padding: 144px 0 80px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  align-items: center;
  ${breakpoint.xl`
    width: min(1120px, calc(100% - 64px));
    padding-top: 176px;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 64px;
  `}
`;
export const HeroCopy = styled(m.div).attrs({ className: "ui-div" })`
  > :where(.ui-p):first-child {
    margin-bottom: 16px;
  }
  :where(.ui-h1) {
    color: var(--text-display);
    font-size: min(var(--font-hero), 7vw);
    font-weight: 600;
    line-height: 1.12;
    letter-spacing: -0.035em;
    margin: 0 0 28px;
    max-inline-size: 730px;
  }
  .hero-title-segment {
    white-space: nowrap;
  }
  .hero-description {
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
    max-inline-size: 58ch;
  }
  ${breakpoint.xxl`
    :where(.ui-h1) {
      font-size: clamp(40px, 4vw, 56px);
    }
  `}
`;
export const HeroActions = styled.div.attrs({ className: "ui-div" })`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 30px;
  flex-direction: column;
  align-items: stretch;
  :where(.ui-a) {
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    padding: 0 24px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 650;
    border: 1px solid #245ce0;
    background: rgba(255, 255, 255, 0.06);
    color: #9dbaff;
    transition:
      transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
      background 280ms ease;
    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
    &:first-child {
      background: #245ce0;
      color: #fff;
      border-color: #245ce0;
    }
    &:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.12);
    }
    &:first-child:hover {
      background: #1947b5;
      border-color: #1947b5;
    }
    &:active {
      transform: translateY(0);
    }
    &:focus-visible {
      outline: 2px solid #14213d;
      outline-offset: 4px;
    }
  }
  ${breakpoint.xs`
    flex-direction: initial;
    align-items: initial;
  `}
`;
export const HeroVisual = styled(m.div).attrs({ className: "ui-div" })`
  position: relative;
  isolation: isolate;
  width: 100%;
  justify-self: center;
  min-height: 252px;
  border: 0;
  background: transparent;
  box-shadow: none;
  display: grid;
  place-items: center;
  overflow: visible;

  .profile-avatar {
    width: 112%;
    height: auto;
    max-inline-size: 294px;
    z-index: 3;
    filter: drop-shadow(0 18px 22px rgba(0, 0, 0, 0.35))
      drop-shadow(0 0 15px rgba(77, 190, 255, 0.2));
  }

  &::before {
    content: "";
    position: absolute;
    z-index: 1;
    inset: -8% -12%;
    border-radius: 46% 54% 58% 42% / 44% 38% 62% 56%;
    opacity: 0.9;
    background:
      radial-gradient(
        circle,
        rgba(255, 255, 255, 0.95) 0 1px,
        transparent 1.6px
      ),
      radial-gradient(circle, rgba(92, 201, 255, 0.9) 0 1px, transparent 1.8px),
      radial-gradient(
        circle,
        rgba(255, 255, 255, 0.54) 0 0.7px,
        transparent 1.4px
      ),
      radial-gradient(
        ellipse at 62% 45%,
        rgba(17, 91, 212, 0.92),
        rgba(8, 38, 105, 0.8) 48%,
        rgba(5, 18, 48, 0.28) 72%,
        transparent 84%
      );
    background-position:
      0 0,
      19px 27px,
      42px 12px,
      center;
    background-size:
      54px 54px,
      76px 76px,
      39px 39px,
      100% 100%;
    filter: blur(0.2px) drop-shadow(0 24px 48px rgba(20, 75, 180, 0.2));
    -webkit-mask-image: radial-gradient(
      ellipse 72% 68% at 54% 50%,
      #000 48%,
      rgba(0, 0, 0, 0.82) 63%,
      transparent 82%
    );
    mask-image: radial-gradient(
      ellipse 72% 68% at 54% 50%,
      #000 48%,
      rgba(0, 0, 0, 0.82) 63%,
      transparent 82%
    );
    pointer-events: none;
  }

  &::after {
    content: "";
    position: absolute;
    z-index: 0;
    inset: 42% -28% -8% -24%;
    border: 0;
    border-radius: 62% 38% 54% 46% / 48% 56% 44% 52%;
    background: linear-gradient(
      105deg,
      transparent 4%,
      rgba(42, 95, 223, 0.08) 20%,
      rgba(60, 168, 255, 0.3) 48%,
      rgba(70, 102, 235, 0.16) 70%,
      transparent 94%
    );
    filter: blur(22px);
    transform: rotate(-5deg) scaleX(1.05);
    pointer-events: none;
  }

  .hero-visual-orbit {
    position: absolute;
    z-index: 2;
    inline-size: 230px;
    block-size: 230px;
    border: 0;
    border-radius: 48% 52% 58% 42% / 44% 38% 62% 56%;
    background: radial-gradient(
      circle,
      rgba(44, 151, 255, 0.18),
      rgba(42, 81, 232, 0.08) 52%,
      transparent 70%
    );
    box-shadow: 0 0 52px rgba(55, 159, 255, 0.2);
    filter: blur(2px);
    pointer-events: none;
  }

  ${breakpoint.xl`
    width: 70%;
    min-height: 364px;

    .profile-avatar {
      max-inline-size: 600px;
    }

    .hero-visual-orbit {
      inline-size: 330px;
      block-size: 330px;
      animation: hero-orbit-breathe 6s ease-in-out infinite;
    }

    &::before {
      animation:
        hero-stars-drift 18s linear infinite,
        hero-organic-morph 9s ease-in-out infinite;
    }

    &::after {
      animation: hero-wave-flow 8s ease-in-out infinite;
    }
  `}

  ${breakpoint.xxl`
    width: 100%;
    min-height: 440px;

    .profile-avatar {
      max-inline-size: 680px;
    }
  `}

  @keyframes hero-stars-drift {
    from {
      transform: translate3d(0, 0, 0);
    }
    to {
      transform: translate3d(28px, 18px, 0);
    }
  }

  @keyframes hero-orbit-breathe {
    0%,
    100% {
      opacity: 0.72;
      transform: scale(0.98);
    }
    50% {
      opacity: 1;
      transform: scale(1.04);
    }
  }

  @keyframes hero-organic-morph {
    0%,
    100% {
      border-radius: 46% 54% 58% 42% / 44% 38% 62% 56%;
    }
    50% {
      border-radius: 56% 44% 43% 57% / 52% 61% 39% 48%;
    }
  }

  @keyframes hero-wave-flow {
    0%,
    100% {
      opacity: 0.54;
      transform: rotate(-5deg) translate3d(-2%, 0, 0) scaleX(1.05);
    }
    50% {
      opacity: 0.9;
      transform: rotate(-2deg) translate3d(3%, -5%, 0) scaleX(1.12);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &::before,
    &::after,
    .hero-visual-orbit {
      animation: none;
    }
  }
`;
export const Approach = styled.section.attrs({ className: "ui-section" })`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: start;
  width: calc(100% - 40px);
  margin: 0 auto 64px;
  padding: 32px 0;
  .approach-heading {
    min-width: 0;
  }
  .approach-heading > :where(.ui-p) {
    margin-bottom: 16px;
  }
  :where(.ui-h2) {
    text-align: left;
    margin: 0;
    font-size: var(--font-section);
    line-height: 1.1;
    letter-spacing: -0.045em;
    color: var(--text-display);
    font-weight: 600;
  }
  > :where(.ui-p) {
    margin: 0;
    max-inline-size: 65ch;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.7;
  }
  ${breakpoint.xl`
    width: min(1120px, calc(100% - 64px));
    margin-top: 32px;
    margin-bottom: 96px;
    padding-top: 48px;
    padding-bottom: 48px;
  `}
`;
