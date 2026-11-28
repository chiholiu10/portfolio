import styled from "styled-components";
import { breakpoint } from "@/styles/Breakpoint";

export const MatcherSurface = styled.section.attrs({ className: "ui-section" })`
  box-sizing: border-box;
  width: min(1120px, calc(100% - 40px));
  margin: 64px auto;
  color: var(--text-heading);
  ${breakpoint.xl`
    width: min(1120px, calc(100% - 64px));
    margin-block: 96px;
  `}
  .matcher-eyebrow {
    color: var(--text-eyebrow);
    text-shadow: 0 0 18px rgba(76, 170, 255, 0.24);
    font-size: var(--font-label);
    font-weight: 650;
    letter-spacing: 0.06em;
    margin: 0 0 10px;
  }
  .matcher-title {
    font-size: var(--font-section);
    font-weight: 600;
    line-height: 1.18;
    letter-spacing: -0.03em;
    margin: 0 0 18px;
    max-inline-size: 22ch;
    text-wrap: balance;
  }
  .matcher-intro {
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.8;
    margin: 0 0 28px;
    max-inline-size: 62ch;
  }
  .matcher-form {
    padding: 22px;
    border: 1px solid rgba(120, 167, 255, 0.2);
    border-radius: 20px;
    background: linear-gradient(145deg, #111a2a, #0b121f);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    ${breakpoint.lg`
      padding: 32px;
    `}
  }
  .matcher-teaser {
    position: relative;
    display: grid;
    grid-template-columns: 1fr;
    gap: 32px;
    min-height: 240px;
    padding: 28px;
    overflow: hidden;
    border: 1px solid rgba(var(--accent-rgb), 0.2);
    border-radius: 28px;
    background:
      radial-gradient(
        circle at 88% 8%,
        rgba(88, 163, 255, 0.22),
        transparent 34%
      ),
      linear-gradient(145deg, #13213a, #0b1424 70%);
    box-shadow:
      0 24px 70px rgba(0, 0, 0, 0.24),
      inset 0 1px 0 rgba(255, 255, 255, 0.06);
    ${breakpoint.lg`
      min-height: 260px;
      padding: 38px 42px;
    `}
  }
  .matcher-teaser-copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: flex-start;
  }
  .matcher-teaser-visual {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 46px minmax(0, 1fr);
    align-items: center;
    min-height: 166px;
  }
  .matcher-vacancy-card,
  .matcher-project-stack {
    position: relative;
    z-index: 2;
    box-sizing: border-box;
    min-width: 0;
    border: 1px solid rgba(140, 190, 255, 0.22);
    border-radius: 18px;
    background: rgba(6, 14, 28, 0.72);
    backdrop-filter: blur(14px);
    box-shadow:
      0 18px 46px rgba(0, 0, 0, 0.24),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }
  .matcher-vacancy-card {
    display: flex;
    min-height: 146px;
    flex-direction: column;
    justify-content: center;
    gap: 11px;
    padding: 22px;
  }
  .matcher-vacancy-icon {
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    margin-bottom: 5px;
    border-radius: 10px;
    color: #d9e8ff;
    background: rgba(var(--accent-rgb), 0.18);
    font-size: 22px;
    animation: matcher-read-pulse 8s ease-in-out infinite;
  }
  .matcher-vacancy-line {
    width: 76%;
    height: 7px;
    border-radius: 999px;
    background: rgba(207, 224, 255, 0.18);
    transform-origin: left center;
    animation: matcher-read-line 8s ease-in-out infinite;
  }
  .matcher-vacancy-line:nth-child(3) {
    animation-delay: 120ms;
  }
  .matcher-vacancy-line:nth-child(4) {
    animation-delay: 240ms;
  }
  .matcher-vacancy-line-wide {
    width: 100%;
  }
  .matcher-vacancy-line-short {
    width: 52%;
  }
  .matcher-flow-path {
    position: relative;
    height: 1px;
    background: linear-gradient(
      90deg,
      rgba(115, 184, 255, 0.18),
      rgba(115, 184, 255, 0.9),
      rgba(115, 184, 255, 0.18)
    );
  }
  .matcher-flow-dot {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 0;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #9bd6ff;
    box-shadow: 0 0 18px rgba(115, 184, 255, 0.85);
    opacity: 0;
    transform: translate(-50%, -50%);
    animation: matcher-flow 8s ease-in-out infinite;
  }
  .matcher-project-stack {
    display: grid;
    gap: 9px;
    min-height: 146px;
    align-content: center;
    padding: 18px;
  }
  .matcher-project-row {
    display: grid;
    grid-template-columns: 28px 1fr 22px;
    align-items: center;
    gap: 10px;
    padding: 9px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.045);
    opacity: 0;
    transform: translateX(-12px) scale(0.98);
    animation: matcher-project-reveal-first 8s ease-in-out infinite;
  }
  .matcher-project-row:nth-child(2) {
    animation-name: matcher-project-reveal-second;
  }
  .matcher-project-row:nth-child(3) {
    animation-name: matcher-project-reveal-third;
  }
  .matcher-project-icon {
    width: 28px;
    height: 24px;
    border-radius: 7px;
    background: linear-gradient(135deg, #3267e7, #64c4ff);
  }
  .matcher-project-row:nth-child(2) .matcher-project-icon {
    background: linear-gradient(135deg, #7554e8, #b78cff);
  }
  .matcher-project-row:nth-child(3) .matcher-project-icon {
    background: linear-gradient(135deg, #168b91, #65d8c5);
  }
  .matcher-project-copy {
    display: grid;
    gap: 5px;
    min-width: 0;
  }
  .matcher-project-line {
    display: block;
    width: 88%;
    height: 6px;
    border-radius: 999px;
    background: rgba(211, 227, 255, 0.24);
  }
  .matcher-project-line-secondary {
    width: 56%;
    height: 4px;
    background: rgba(211, 227, 255, 0.13);
  }
  .matcher-project-check {
    color: #88e5c5;
    font-size: 13px;
    font-style: normal;
    text-align: center;
  }
  @keyframes matcher-read-pulse {
    0%,
    12%,
    68%,
    100% {
      box-shadow: 0 0 0 rgba(88, 163, 255, 0);
      transform: scale(1);
    }
    24%,
    38% {
      box-shadow: 0 0 24px rgba(88, 163, 255, 0.36);
      transform: scale(1.06);
    }
  }
  @keyframes matcher-read-line {
    0%,
    10%,
    68%,
    100% {
      background: rgba(207, 224, 255, 0.18);
      transform: scaleX(1);
    }
    22%,
    34% {
      background: rgba(126, 187, 255, 0.58);
      transform: scaleX(0.84);
    }
  }
  @keyframes matcher-flow {
    0%,
    30% {
      inset-inline-start: 0;
      opacity: 0;
    }
    34% {
      opacity: 1;
    }
    50% {
      inset-inline-start: 100%;
      opacity: 1;
    }
    54%,
    100% {
      inset-inline-start: 100%;
      opacity: 0;
    }
  }
  @keyframes matcher-project-reveal-first {
    0%,
    42%,
    94%,
    100% {
      opacity: 0;
      transform: translateX(-12px) scale(0.98);
    }
    48%,
    89% {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }
  @keyframes matcher-project-reveal-second {
    0%,
    53%,
    94%,
    100% {
      opacity: 0;
      transform: translateX(-12px) scale(0.98);
    }
    59%,
    89% {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }
  @keyframes matcher-project-reveal-third {
    0%,
    64%,
    94%,
    100% {
      opacity: 0;
      transform: translateX(-12px) scale(0.98);
    }
    70%,
    89% {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }
  .matcher-teaser-visual {
    display: block;
    min-width: 0;
    min-height: 0;
    width: min(100%, 600px);
    margin-inline: auto;
  }
  .matcher-demo {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .matcher-demo-panel,
  .matcher-demo-result-bg {
    fill: rgba(5, 13, 27, 0.78);
    stroke: rgba(143, 193, 255, 0.24);
  }
  .matcher-demo-icon-bg {
    fill: rgba(71, 132, 255, 0.16);
    stroke: rgba(126, 184, 255, 0.22);
  }
  .matcher-demo-icon {
    fill: none;
    stroke: #b9d9ff;
    stroke-width: 2;
    stroke-linecap: round;
  }
  .matcher-demo-line,
  .matcher-demo-result-line,
  .matcher-demo-score-bg {
    fill: rgba(207, 224, 255, 0.16);
  }
  .matcher-demo-line-primary {
    fill: rgba(171, 207, 255, 0.28);
  }
  .matcher-demo-result-line-short {
    fill: rgba(207, 224, 255, 0.1);
  }
  .matcher-demo-scan {
    fill: #70bbff;
    filter: drop-shadow(0 0 8px rgba(79, 169, 255, 0.85));
    opacity: 0;
  }
  .matcher-demo-path {
    fill: none;
    stroke: rgba(109, 183, 255, 0.34);
    stroke-width: 1.5;
    stroke-dasharray: 5 6;
  }
  .matcher-demo-packet {
    fill: #8ed3ff;
    opacity: 0;
  }
  .matcher-demo-engine-ring {
    fill: rgba(27, 61, 113, 0.44);
    stroke: rgba(112, 187, 255, 0.36);
    stroke-width: 1.5;
    transform-origin: 310px 125px;
  }
  .matcher-demo-engine-core {
    fill: rgba(53, 113, 220, 0.38);
  }
  .matcher-demo-spark {
    fill: #c9e6ff;
  }
  .matcher-demo-result {
    opacity: 0;
    transform: translateX(-14px);
  }
  .matcher-demo-result-first {
    animation-name: none;
  }
  .matcher-demo-result-second {
    animation-name: none;
  }
  .matcher-demo-result-third {
    animation-name: none;
  }
  .matcher-demo--playing .matcher-demo-scan {
    animation: matcher-svg-scan 9s ease-in-out both;
  }
  .matcher-demo--playing .matcher-demo-packet {
    animation: matcher-svg-packet 9s ease-in-out both;
  }
  .matcher-demo--playing .matcher-demo-engine-ring {
    animation: matcher-svg-engine 9s ease-in-out both;
  }
  .matcher-demo--playing .matcher-demo-result-first {
    animation: matcher-svg-result-first 9s ease-in-out both;
  }
  .matcher-demo--playing .matcher-demo-result-second {
    animation: matcher-svg-result-second 9s ease-in-out both;
  }
  .matcher-demo--playing .matcher-demo-result-third {
    animation: matcher-svg-result-third 9s ease-in-out both;
  }
  .matcher-demo--complete .matcher-demo-scan,
  .matcher-demo--complete .matcher-demo-packet,
  .matcher-demo--complete .matcher-demo-engine-ring,
  .matcher-demo--complete .matcher-demo-result {
    animation: none;
  }
  .matcher-demo--complete .matcher-demo-scan,
  .matcher-demo--complete .matcher-demo-packet {
    opacity: 0;
  }
  .matcher-demo--complete .matcher-demo-result {
    opacity: 1;
    transform: none;
  }
  .matcher-demo-score {
    fill: #68d9bc;
  }
  .matcher-demo-check-bg {
    fill: rgba(70, 190, 153, 0.13);
    stroke: rgba(111, 228, 191, 0.24);
  }
  .matcher-demo-check {
    fill: none;
    stroke: #83e5c6;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @keyframes matcher-svg-scan {
    0%,
    8%,
    32%,
    100% {
      opacity: 0;
      transform: translateY(0);
    }
    12% {
      opacity: 1;
    }
    28% {
      opacity: 1;
      transform: translateY(78px);
    }
  }
  @keyframes matcher-svg-packet {
    0%,
    30% {
      opacity: 0;
      transform: translateX(0);
    }
    34% {
      opacity: 1;
    }
    43% {
      opacity: 1;
      transform: translateX(90px);
    }
    47%,
    100% {
      opacity: 0;
      transform: translateX(118px);
    }
  }
  @keyframes matcher-svg-engine {
    0%,
    35%,
    54%,
    100% {
      filter: drop-shadow(0 0 0 rgba(92, 177, 255, 0));
      transform: scale(1);
    }
    43%,
    49% {
      filter: drop-shadow(0 0 11px rgba(92, 177, 255, 0.62));
      transform: scale(1.1);
    }
  }
  @keyframes matcher-svg-result-first {
    0%,
    49% {
      opacity: 0;
      transform: translateX(-14px);
    }
    55%,
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes matcher-svg-result-second {
    0%,
    60% {
      opacity: 0;
      transform: translateX(-14px);
    }
    66%,
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @keyframes matcher-svg-result-third {
    0%,
    71% {
      opacity: 0;
      transform: translateX(-14px);
    }
    77%,
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  .matcher-field-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 22px;
  }
  .matcher-label {
    font-size: 15px;
    font-weight: 650;
  }
  .matcher-document-input {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .matcher-upload,
  .matcher-example {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 38px;
    padding: 8px 12px;
    border-radius: 9px;
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition:
      color 180ms ease,
      background 180ms ease,
      border-color 180ms ease;
  }
  .matcher-upload {
    flex: 0 0 auto;
    border: 1px solid rgba(var(--accent-rgb), 0.28);
    background: rgba(var(--accent-rgb), 0.08);
    color: #b9d9ff;
  }
  .matcher-upload:hover {
    border-color: rgba(var(--accent-rgb), 0.64);
    background: rgba(var(--accent-rgb), 0.18);
    color: #fff;
  }
  .matcher-upload:disabled,
  .matcher-example:disabled {
    opacity: 0.58;
    cursor: wait;
  }
  .matcher-upload-hint {
    margin: 0;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.5;
  }
  .matcher-input-shell {
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(120, 167, 255, 0.32);
    border-radius: 20px;
    background: rgba(7, 13, 24, 0.82);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.04),
      0 14px 36px rgba(0, 0, 0, 0.14);
    transition:
      border-color 180ms ease,
      box-shadow 180ms ease,
      background 180ms ease;
  }
  .matcher-input-shell:focus-within {
    border-color: var(--accent);
    box-shadow:
      0 0 0 3px rgba(var(--accent-rgb), 0.14),
      0 18px 44px rgba(0, 0, 0, 0.2);
  }
  .matcher-input-shell-dragging {
    border-color: #79c5ff;
    background: rgba(19, 45, 83, 0.92);
    box-shadow:
      0 0 0 4px rgba(var(--accent-rgb), 0.16),
      0 22px 54px rgba(0, 0, 0, 0.28);
  }
  .matcher-input {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-height: 180px;
    resize: vertical;
    padding: 20px 20px 12px;
    border: 0;
    background: transparent;
    outline: 0;
    color: var(--text-heading);
    font: inherit;
    font-size: 16px;
    line-height: 1.7;
    transition: opacity 180ms ease;
  }
  .matcher-input::placeholder {
    color: var(--text-muted);
    opacity: 1;
  }
  .matcher-input:disabled {
    opacity: 0.58;
  }
  .matcher-input-toolbar {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 14px 14px;
    ${breakpoint.sm`
      flex-direction: row;
      align-items: center;
    `}
  }
  .matcher-drop-overlay {
    position: absolute;
    inset: 8px;
    z-index: 2;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 10px;
    border: 1px dashed rgba(157, 213, 255, 0.78);
    border-radius: 15px;
    background: rgba(10, 28, 54, 0.9);
    color: #e7f4ff;
    font-size: 14px;
    font-weight: 650;
    pointer-events: none;
    backdrop-filter: blur(8px);
  }
  .matcher-drop-icon {
    display: grid;
    width: 38px;
    height: 38px;
    place-items: center;
    border-radius: 50%;
    background: var(--accent);
    color: #fff;
    font-size: 24px;
    font-weight: 400;
    box-shadow: 0 0 28px rgba(var(--accent-rgb), 0.38);
  }
  .matcher-note {
    color: var(--text-muted);
    font-size: 13px;
    line-height: 1.6;
    margin: 14px 0 0;
  }
  .matcher-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px 24px;
    margin-top: 20px;
  }
  .matcher-submit,
  .matcher-link {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 46px;
    padding: 12px 20px;
    border: 1px solid var(--accent);
    border-radius: 8px;
    background: var(--accent);
    color: #fff;
    font: inherit;
    font-size: 14px;
    font-weight: 650;
    text-decoration: none;
    cursor: pointer;
    transition:
      background 180ms ease,
      border-color 180ms ease;
  }
  .matcher-submit {
    width: 100%;
  }
  .matcher-teaser-action {
    width: auto;
    box-shadow: 0 12px 30px rgba(var(--accent-rgb), 0.28);
  }
  ${breakpoint.sm`
    .matcher-submit {
      width: auto;
    }
  `}
  .matcher-submit:hover, .matcher-link:hover {
    background: #1947b5;
    border-color: #1947b5;
  }
  .matcher-submit:disabled {
    opacity: 0.65;
    cursor: wait;
  }
  .matcher-example {
    border: 1px solid transparent;
    background: transparent;
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .matcher-example:hover {
    background: rgba(var(--accent-rgb), 0.08);
  }
  .matcher-document-status {
    margin: 10px 0 0;
    color: #a9d8ff;
    font-size: 13px;
    line-height: 1.5;
  }
  .matcher-example:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .matcher-submit:focus-visible,
  .matcher-upload:focus-visible,
  .matcher-example:focus-visible,
  .matcher-evidence-link:focus-visible,
  .matcher-portfolio-link:focus-visible,
  .matcher-verification-link:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 4px;
  }
  .matcher-error {
    color: #a22f29;
    margin: 18px 0 0;
    font-size: 14px;
    line-height: 1.6;
  }
  .matcher-results {
    scroll-margin-top: 100px;
    margin-top: 32px;
  }
  .matcher-results-heading {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .matcher-result-title {
    font-size: 22px;
    font-weight: 600;
    margin: 0;
    line-height: 1.4;
  }
  .matcher-new-vacancy {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 9px 13px;
    border: 1px solid rgba(var(--accent-rgb), 0.32);
    border-radius: 8px;
    background: rgba(15, 24, 39, 0.92);
    color: var(--accent);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .matcher-new-vacancy-icon {
    flex: 0 0 auto;
  }
  .matcher-new-vacancy:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  ${breakpoint.sm`
    .matcher-results-heading {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .matcher-new-vacancy {
      flex: 0 0 auto;
    }
  `}
  .matcher-results-note {
    margin: 8px 0 22px;
  }
  .matcher-verification-note {
    margin: -10px 0 22px;
    color: var(--text-body);
    font-size: 13px;
    line-height: 1.65;
  }
  .matcher-verification-link {
    color: var(--accent);
    font-weight: 650;
    text-underline-offset: 4px;
  }
  .matcher-explanation {
    display: grid;
    gap: 20px;
  }
  .matcher-explanation-summary {
    display: grid;
    gap: 8px;
    padding: 18px 20px;
    border: 1px solid rgba(120, 167, 255, 0.2);
    border-radius: 14px;
    background: linear-gradient(135deg, #111a2a, #0b1424);
  }
  .matcher-coverage,
  .matcher-confidence-note {
    margin: 0;
  }
  .matcher-coverage {
    color: var(--text-heading);
    font-size: 15px;
    line-height: 1.5;
  }
  .matcher-coverage-value {
    color: var(--accent);
    font-size: 20px;
  }
  .matcher-confidence-note {
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.6;
  }
  .matcher-requirement-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    padding: 0;
    margin: 0;
    list-style: none;
  }
  ${breakpoint.xl`
    .matcher-requirement-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  `}
  .matcher-requirement {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
    padding: 20px;
    border: 1px solid rgba(120, 167, 255, 0.18);
    border-radius: 16px;
    background: rgba(15, 24, 39, 0.9);
    ${breakpoint.sm`
      padding: 24px;
    `}
  }
  .matcher-requirement-heading,
  .matcher-evidence-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 16px;
  }
  .matcher-case-title {
    margin: 0;
    font-size: 20px;
    font-weight: 650;
    letter-spacing: -0.02em;
    line-height: 1.4;
  }
  .matcher-requirement-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 -8px;
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .matcher-requirement-tag {
    padding: 3px 7px;
    border: 1px solid rgba(120, 167, 255, 0.2);
    border-radius: 999px;
  }
  .matcher-requirement-separator {
    align-self: center;
    color: var(--text-muted);
    font-size: 12px;
  }
  .matcher-confidence {
    display: inline-flex;
    align-items: center;
    min-height: 28px;
    padding: 4px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.3;
  }
  .matcher-confidence--verified {
    color: #12523d;
    background: #dff7ec;
  }
  .matcher-confidence--transferable {
    color: #654d13;
    background: #fff4cf;
  }
  .matcher-confidence--missing {
    color: #8c3b32;
    background: #fff0ed;
  }
  .matcher-confidence--not-assessed {
    color: #3f4f69;
    background: #eaf0f8;
  }
  .matcher-confidence--profile-match {
    color: #12523d;
    background: #dff7ec;
  }
  .matcher-confidence--manual-review {
    color: #4b5365;
    background: #e9edf5;
  }
  .matcher-source-text {
    display: block;
    margin-top: 8px;
    color: var(--text-muted);
    font-size: 13px;
    font-style: italic;
  }
  .matcher-profile-copy {
    margin: 0;
    color: var(--text);
    font-size: 15px;
    font-weight: 650;
    line-height: 1.55;
  }
  .matcher-evidence-list {
    display: grid;
    gap: 14px;
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .matcher-evidence-item {
    min-width: 0;
    padding-top: 16px;
    border-top: 1px solid rgba(120, 167, 255, 0.16);
  }
  .matcher-evidence-heading {
    margin-bottom: 12px;
    color: var(--text-heading);
    font-size: 14px;
  }
  .matcher-evidence-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 14px;
  }
  .matcher-portfolio-link {
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text-body);
    font: inherit;
    font-size: 12px;
    font-weight: 650;
    text-decoration: underline;
    text-decoration-style: dotted;
    text-underline-offset: 4px;
    cursor: pointer;
  }
  .matcher-evidence-link {
    color: var(--accent);
    font-size: 12px;
    font-weight: 650;
    text-underline-offset: 4px;
  }
  .matcher-relevance {
    display: grid;
    gap: 4px;
    margin: 0 0 10px;
    color: var(--text-body);
    font-size: 13px;
    line-height: 1.6;
  }
  .matcher-relevance-label {
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .matcher-evidence {
    color: var(--text-body);
    line-height: 1.75;
    font-size: 14px;
    margin: 0;
  }
  .matcher-details {
    color: var(--text-body);
    font-size: 14px;
    margin: 12px 0 0;
  }
  .matcher-details-toggle {
    color: var(--accent);
    cursor: pointer;
    font-weight: 600;
    padding-block: 4px;
  }
  .matcher-details-toggle:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 4px;
  }
  .matcher-details-copy {
    line-height: 1.75;
    white-space: pre-line;
  }
  .matcher-missing-copy {
    margin: 0;
    color: var(--text-body);
    font-size: 14px;
    line-height: 1.7;
  }
  @media (prefers-reduced-motion: reduce) {
    .matcher-input,
    .matcher-submit,
    .matcher-evidence-link,
    .matcher-portfolio-link,
    .matcher-verification-link {
      transition: none;
    }
    .matcher-vacancy-icon,
    .matcher-vacancy-line,
    .matcher-flow-dot,
    .matcher-project-row {
      animation: none;
    }
    .matcher-flow-dot {
      inset-inline-start: 50%;
      opacity: 1;
    }
    .matcher-project-row {
      opacity: 1;
      transform: none;
    }
    .matcher-demo-scan,
    .matcher-demo-packet,
    .matcher-demo-engine-ring,
    .matcher-demo-result {
      animation: none;
    }
    .matcher-demo-scan,
    .matcher-demo-packet {
      opacity: 0;
    }
    .matcher-demo-result {
      opacity: 1;
      transform: none;
    }
  }
`;
