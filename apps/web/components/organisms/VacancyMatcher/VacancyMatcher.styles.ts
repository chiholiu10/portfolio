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
  .matcher-process {
    box-sizing: border-box;
    width: min(760px, 100%);
    margin: 0 0 28px;
    padding: 18px;
    border: 1px solid rgba(var(--accent-rgb), 0.18);
    border-radius: 16px;
    background: rgba(var(--accent-rgb), 0.05);
  }
  .matcher-process-title {
    margin: 0 0 12px;
    color: var(--text-heading);
    font-size: 14px;
    font-weight: 650;
  }
  .matcher-process-list {
    display: grid;
    gap: 8px;
    margin: 0;
    padding-inline-start: 22px;
    color: var(--text-body);
    font-size: 13px;
    line-height: 1.55;
    ${breakpoint.md`
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px 28px;
    `}
  }
  .matcher-process-step {
    padding-inline-start: 4px;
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
  .matcher-upload {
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
  .matcher-upload:disabled {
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
  .matcher-upload-progress {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    width: min(440px, 100%);
    min-height: 58px;
    margin-top: 14px;
    padding: 10px 12px 8px;
    border: 1px solid rgba(var(--accent-rgb), 0.24);
    border-radius: 12px;
    background: rgba(8, 17, 31, 0.72);
  }
  .matcher-upload-phase-icon {
    display: grid;
    width: 20px;
    height: 20px;
    place-items: center;
    color: #63e6c6;
  }
  .matcher-upload-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #3994ff;
    box-shadow: 0 0 0 5px rgba(57, 148, 255, 0.12);
  }
  .matcher-upload-check {
    width: 20px;
    height: 20px;
  }
  .matcher-upload-phase-window {
    position: relative;
    display: block;
    height: 20px;
    overflow: hidden;
  }
  .matcher-upload-phase-label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    color: var(--text-heading);
    font-size: 13px;
    font-weight: 650;
    line-height: 20px;
  }
  .matcher-upload-track {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 3px;
  }
  .matcher-upload-track-segment {
    height: 2px;
    border-radius: 999px;
    background: rgba(120, 167, 255, 0.18);
    transition:
      background 220ms ease,
      box-shadow 220ms ease;
  }
  .matcher-upload-track-segment[data-complete="true"] {
    background: #3994ff;
    box-shadow: 0 0 8px rgba(57, 148, 255, 0.28);
  }
  .matcher-upload-progress-ready
    .matcher-upload-track-segment[data-complete="true"] {
    background: #63e6c6;
    box-shadow: 0 0 8px rgba(99, 230, 198, 0.24);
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
    opacity: 1;
    cursor: wait;
  }
  .matcher-document-status {
    margin: 10px 0 0;
    color: #a9d8ff;
    font-size: 13px;
    line-height: 1.5;
  }
  .matcher-submit:focus-visible,
  .matcher-upload:focus-visible,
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
  }
`;
