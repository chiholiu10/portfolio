import { useScrollReveal } from "@/components/atoms/Motion/useScrollReveal";
import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
  type FormEvent,
} from "react";
import Link from "next/link";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  matchResponseSchema,
  type VacancyMatch,
} from "@portfolio/matcher-contracts";
import { MatcherSurface } from "@/components/organisms/VacancyMatcher/VacancyMatcher.styles";
import {
  createEvidenceJourney,
  type EvidenceJourney,
} from "@/lib/evidence-journey";
import {
  clearEvidenceJourneyResult,
  loadEvidenceJourneyResult,
  saveEvidenceJourneyResult,
} from "@/lib/evidence-journey-session";
import { vacancyDocumentResponseSchema } from "@/lib/vacancy-document";
import {
  prepareVacancyDocument,
  UnsupportedVacancyDocumentError,
} from "@/lib/vacancy-document-upload";
import { fetchWithTimeout } from "@/lib/fetch-with-timeout";

import type { HomeSections } from "@/lib/content-model";

type VacancyMatcherProps = {
  data: HomeSections["vacancyMatcher"];
  onJourneyChange?: (journey: EvidenceJourney | null) => void;
};

type UploadPhase = "preparing" | "reading" | "matching" | "ready";

const uploadPhaseIndex: Record<UploadPhase, number> = {
  preparing: 0,
  reading: 1,
  matching: 2,
  ready: 3,
};

const readFileAsBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File reading failed"));
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result : "";
      const separator = value.indexOf(",");
      if (separator < 0) reject(new Error("Invalid file data"));
      else resolve(value.slice(separator + 1));
    };
    reader.readAsDataURL(file);
  });

const evidenceStatusLabel = (
  status: VacancyMatch["requirementAnalysis"][number]["status"],
  confidence: number,
  manualReviewLabel: string,
) => {
  if (status === "verified") return `${confidence}% evidence confidence`;
  if (status === "transferable") return "Transferable evidence";
  if (status === "profile-match") return "Confirmed profile match";
  if (status === "not-assessed") return "Profile check required";
  if (status === "manual-review") return manualReviewLabel;
  return "No verified evidence";
};

const requirementTitle = (requirement: string) => {
  const seniority = requirement.match(/^Seniority:\s*(.+)$/i);
  return seniority ? `${seniority[1]}-level experience` : requirement;
};

export function VacancyMatcher({ data, onJourneyChange }: VacancyMatcherProps) {
  const [vacancy, setVacancy] = useState("");
  const [result, setResult] = useState<VacancyMatch | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [documentMessage, setDocumentMessage] = useState("");
  const [documentPending, setDocumentPending] = useState(false);
  const [documentDragging, setDocumentDragging] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<UploadPhase | null>(null);
  const [uploadPhaseComplete, setUploadPhaseComplete] = useState(false);
  const requestInFlight = useRef(false);
  const readyStatusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldFocusResults = useRef(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const vacancyInputRef = useRef<HTMLTextAreaElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const { ref: formRef, style: formStyle } = useScrollReveal<HTMLFormElement>();
  const [formFocused, setFormFocused] = useState(false);

  useEffect(() => {
    if (!result) return;
    if (!shouldFocusResults.current) return;
    shouldFocusResults.current = false;
    const frame = requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: reduceMotion ? "instant" : "smooth",
        block: "start",
      });
      resultsRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [result, reduceMotion]);

  useEffect(() => {
    const storedResult = loadEvidenceJourneyResult();
    if (!storedResult) return;

    const frame = requestAnimationFrame(() => {
      setResult(storedResult);
      onJourneyChange?.(createEvidenceJourney(storedResult));
    });
    return () => cancelAnimationFrame(frame);
  }, [onJourneyChange]);

  useEffect(
    () => () => {
      if (readyStatusTimer.current) clearTimeout(readyStatusTimer.current);
    },
    [],
  );

  if (!data.section) return null;
  const { eyebrow, title, subtitle, arrays: copy } = data.section;

  const transitionUploadPhase = async (nextPhase: UploadPhase) => {
    setUploadPhaseComplete(true);
    if (!reduceMotion) {
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
    setUploadPhase(nextPhase);
    setUploadPhaseComplete(nextPhase === "ready");
  };

  async function runMatch(
    vacancyText: string,
    beforeResults?: () => Promise<void>,
  ) {
    if (requestInFlight.current) return false;
    requestInFlight.current = true;
    setPending(true);
    setError("");
    setResult(null);
    clearEvidenceJourneyResult();
    onJourneyChange?.(null);
    try {
      const response = await fetchWithTimeout(
        "/api/vacancy-match",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vacancy: vacancyText }),
        },
        35_000,
      );
      const payload = await response.json();
      if (!response.ok) {
        setError(
          response.status === 429 || payload?.code === "MATCHER_BUSY"
            ? copy.busyMessage
            : copy.errorMessage,
        );
        return false;
      }
      const parsedResult = matchResponseSchema.parse(payload);
      await beforeResults?.();
      shouldFocusResults.current = true;
      setResult(parsedResult);
      saveEvidenceJourneyResult(parsedResult);
      onJourneyChange?.(createEvidenceJourney(parsedResult));
      return true;
    } catch (failure) {
      setError(
        failure instanceof Error && failure.name === "TimeoutError"
          ? copy.timeoutMessage
          : copy.errorMessage,
      );
      return false;
    } finally {
      requestInFlight.current = false;
      setPending(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (documentPending) return;
    void runMatch(vacancy);
  }

  const extractDocument = async (file: File) => {
    if (readyStatusTimer.current) clearTimeout(readyStatusTimer.current);
    setDocumentMessage("");
    setError("");
    setDocumentPending(true);
    setUploadPhase("preparing");
    setUploadPhaseComplete(false);
    try {
      const prepared = await prepareVacancyDocument(file);
      const data = await readFileAsBase64(prepared.file);
      await transitionUploadPhase("reading");
      const response = await fetchWithTimeout(
        "/api/vacancy-extract",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: prepared.fileName,
            mimeType: prepared.mimeType,
            data,
          }),
        },
        35_000,
      );
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error("Document extraction failed");
      const extracted = vacancyDocumentResponseSchema.parse(payload);
      setVacancy(extracted.text);
      await transitionUploadPhase("matching");
      const matched = await runMatch(extracted.text, () =>
        transitionUploadPhase("ready"),
      );
      if (matched) {
        setDocumentMessage(copy.uploadSuccess);
        readyStatusTimer.current = setTimeout(
          () => {
            setUploadPhase(null);
            setUploadPhaseComplete(false);
            readyStatusTimer.current = null;
          },
          reduceMotion ? 800 : 1_400,
        );
      } else {
        setUploadPhase(null);
        setUploadPhaseComplete(false);
      }
    } catch (failure) {
      setUploadPhase(null);
      setUploadPhaseComplete(false);
      setDocumentMessage(
        failure instanceof UnsupportedVacancyDocumentError
          ? copy.uploadUnsupported
          : copy.uploadError,
      );
    } finally {
      setDocumentPending(false);
    }
  };

  const handleDocumentDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDocumentDragging(false);
    if (pending || documentPending) return;
    const file = event.dataTransfer.files[0];
    if (file) void extractDocument(file);
  };

  const showProjectInPortfolio = (projectId: string) => {
    const project = document.getElementById(`portfolio-project-${projectId}`);
    if (!project) return;

    project.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "center",
    });
    project.focus({ preventScroll: true });
  };

  const startNewVacancy = () => {
    setVacancy("");
    setResult(null);
    setError("");
    clearEvidenceJourneyResult();
    onJourneyChange?.(null);
    requestAnimationFrame(() => {
      vacancyInputRef.current?.scrollIntoView({
        behavior: reduceMotion ? "instant" : "smooth",
        block: "center",
      });
      vacancyInputRef.current?.focus({ preventScroll: true });
    });
  };

  return (
    <MatcherSurface id="vacancy-match" aria-labelledby="matcher-title">
      <div className="matcher-heading" id="matcher-heading-reveal">
        <p className="matcher-eyebrow">{eyebrow}</p>
        <h2 className="matcher-title" id="matcher-title">
          {title}
        </h2>
        <p className="matcher-intro">{subtitle}</p>
        <div
          className="matcher-process"
          aria-labelledby="matcher-process-title"
        >
          <p className="matcher-process-title" id="matcher-process-title">
            {copy.processTitle}
          </p>
          <ol className="matcher-process-list">
            {copy.processSteps.map((step) => (
              <li className="matcher-process-step" key={step}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <m.form
        className="matcher-form"
        id="matcher-form"
        ref={formRef}
        style={
          formFocused ? { opacity: 1, y: 0 } : { ...formStyle, opacity: 1 }
        }
        onFocusCapture={() => setFormFocused(true)}
        onSubmit={submit}
        aria-busy={pending || documentPending}
      >
        <div className="matcher-field-heading">
          <label className="matcher-label" htmlFor="matcher-vacancy">
            {copy.label}
          </label>
        </div>
        <input
          className="matcher-document-input"
          ref={documentInputRef}
          type="file"
          accept="application/pdf,image/*,.heic,.heif"
          disabled={pending || documentPending}
          aria-label={copy.uploadButton}
          aria-describedby="matcher-upload-hint matcher-document-privacy"
          onChange={(event) => {
            const input = event.currentTarget;
            const file = event.target.files?.[0];
            input.value = "";
            if (file) void extractDocument(file);
          }}
        />
        <div
          className={`matcher-input-shell${documentDragging ? " matcher-input-shell-dragging" : ""}`}
          onDragEnter={(event) => {
            event.preventDefault();
            if (!pending && !documentPending) setDocumentDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setDocumentDragging(false);
            }
          }}
          onDrop={handleDocumentDrop}
        >
          <textarea
            className="matcher-input"
            id="matcher-vacancy"
            ref={vacancyInputRef}
            required
            minLength={40}
            maxLength={8000}
            value={vacancy}
            disabled={pending || documentPending}
            onChange={(event) => {
              setVacancy(event.target.value);
              setResult(null);
              setError("");
              clearEvidenceJourneyResult();
              onJourneyChange?.(null);
            }}
            placeholder={copy.placeholder}
            aria-describedby="matcher-upload-hint matcher-privacy"
          />
          <div className="matcher-input-toolbar">
            <button
              className="matcher-upload"
              type="button"
              disabled={pending || documentPending}
              onClick={() => documentInputRef.current?.click()}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {documentPending ? copy.uploadPending : copy.uploadButton}
            </button>
            <p className="matcher-upload-hint" id="matcher-upload-hint">
              {copy.uploadHint}
            </p>
          </div>
          {documentDragging && (
            <div className="matcher-drop-overlay" aria-hidden="true">
              <span className="matcher-drop-icon">+</span>
              <span>{copy.uploadButton}</span>
            </div>
          )}
        </div>

        {uploadPhase && (
          <div
            className={`matcher-upload-progress${uploadPhase === "ready" ? " matcher-upload-progress-ready" : ""}`}
            data-phase-complete={uploadPhaseComplete}
            role="status"
            aria-live="polite"
          >
            <span className="matcher-upload-phase-icon" aria-hidden="true">
              <AnimatePresence initial={false} mode="wait">
                {uploadPhaseComplete ? (
                  <m.svg
                    key="complete"
                    className="matcher-upload-check"
                    viewBox="0 0 20 20"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.4 }}
                  >
                    <m.path
                      d="m4.5 10 3.4 3.4 7.6-7.6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduceMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: reduceMotion ? 0 : 0.28 }}
                    />
                  </m.svg>
                ) : (
                  <m.span
                    key="active"
                    className="matcher-upload-dot"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.5 }}
                    animate={
                      reduceMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: [0.7, 1, 0.7], scale: [0.84, 1, 0.84] }
                    }
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                )}
              </AnimatePresence>
            </span>
            <span className="matcher-upload-phase-window">
              <AnimatePresence initial={false} mode="wait">
                <m.span
                  className="matcher-upload-phase-label"
                  key={uploadPhase}
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                  transition={{ duration: reduceMotion ? 0 : 0.24 }}
                >
                  {
                    {
                      preparing: copy.uploadPreparing,
                      reading: copy.uploadReading,
                      matching: copy.uploadMatching,
                      ready: copy.uploadReady,
                    }[uploadPhase]
                  }
                </m.span>
              </AnimatePresence>
            </span>
            <span className="matcher-upload-track" aria-hidden="true">
              {Object.keys(uploadPhaseIndex).map((phase) => (
                <span
                  className="matcher-upload-track-segment"
                  data-complete={
                    uploadPhaseIndex[phase as UploadPhase] <=
                    uploadPhaseIndex[uploadPhase]
                  }
                  key={phase}
                />
              ))}
            </span>
          </div>
        )}

        <p className="matcher-note" id="matcher-document-privacy">
          {copy.documentPrivacyNote}
        </p>

        {documentMessage && (
          <p className="matcher-document-status" role="status">
            {documentMessage}
          </p>
        )}

        <div className="matcher-actions">
          <button
            className="matcher-submit"
            type="submit"
            disabled={pending || documentPending}
          >
            <m.span
              aria-hidden="true"
              animate={
                pending && !reduceMotion ? { rotate: 360 } : { rotate: 0 }
              }
              transition={{
                duration: 2,
                repeat: pending && !reduceMotion ? Infinity : 0,
                ease: "linear",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </m.span>
            {pending ? copy.pendingButton : copy.submitButton}
          </button>
        </div>
        <p className="matcher-note" id="matcher-privacy">
          {copy.lengthHint}
        </p>
        {error && (
          <p className="matcher-error" role="alert">
            {error}
          </p>
        )}
      </m.form>
      <div aria-live="polite" aria-atomic="true">
        {pending && (
          <p className="matcher-note" role="status">
            {copy.pendingMessage}
          </p>
        )}
        {result && (
          <div
            className="matcher-results"
            ref={resultsRef}
            tabIndex={-1}
            aria-labelledby="matcher-results-title"
          >
            <div className="matcher-results-heading">
              <h3 className="matcher-result-title" id="matcher-results-title">
                {result.matches.length ? copy.resultsTitle : copy.emptyTitle}
              </h3>
              <button
                className="matcher-new-vacancy"
                type="button"
                onClick={startNewVacancy}
              >
                <svg
                  className="matcher-new-vacancy-icon"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M20 11a8 8 0 1 0-2.34 5.66M20 4v7h-7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Check another vacancy
              </button>
            </div>
            <p className="matcher-note matcher-results-note">
              {result.mode === "ai" ? copy.aiNote : copy.keywordNote}{" "}
              {copy.comparisonNote}
            </p>
            {result.matches.length > 0 && (
              <p className="matcher-verification-note">
                {copy.verificationNote}{" "}
                <Link
                  className="matcher-verification-link"
                  href="/project/ai-vacancy-matcher#evaluation-and-scope"
                >
                  {copy.verificationLink}
                </Link>
              </p>
            )}
            {result.requirementAnalysis.length > 0 && (
              <div className="matcher-explanation">
                <div className="matcher-explanation-summary">
                  <p className="matcher-coverage">
                    <strong className="matcher-coverage-value">
                      {
                        result.requirementAnalysis.filter(
                          (item) =>
                            item.status === "verified" ||
                            item.status === "transferable",
                        ).length
                      }
                      /{result.requirementAnalysis.length}
                    </strong>{" "}
                    vacancy requirements automatically supported by portfolio
                    evidence
                  </p>
                  <p className="matcher-confidence-note">
                    {
                      result.requirementAnalysis.filter(
                        (item) => item.status === "manual-review",
                      ).length
                    }{" "}
                    {copy.manualReviewSummary}
                  </p>
                  <p className="matcher-confidence-note">
                    Verified evidence demonstrates the requested skill directly.
                    Transferable evidence is related experience and is never
                    presented as direct tool experience.
                  </p>
                </div>
                <ol className="matcher-requirement-list">
                  {result.requirementAnalysis.map((item) => (
                    <ScrollCase key={item.requirement}>
                      {(() => {
                        const detail = result.requirementDetails.find(
                          (requirement) =>
                            requirement.name === item.requirement,
                        );
                        return detail ? (
                          <p className="matcher-requirement-meta">
                            <span className="matcher-requirement-tag">
                              {detail.priority}
                            </span>
                            <span
                              className="matcher-requirement-separator"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span className="matcher-requirement-tag">
                              {detail.category}
                            </span>
                          </p>
                        ) : null;
                      })()}
                      <div className="matcher-requirement-heading">
                        <h4 className="matcher-case-title">
                          {requirementTitle(item.requirement)}
                        </h4>
                        <span
                          className={`matcher-confidence matcher-confidence--${item.status}`}
                        >
                          {evidenceStatusLabel(
                            item.status,
                            item.confidence,
                            copy.manualReviewLabel,
                          )}
                        </span>
                      </div>
                      {item.evidence.length > 0 && (
                        <ul className="matcher-evidence-list">
                          {item.evidence.map((evidence) => (
                            <li
                              className="matcher-evidence-item"
                              key={evidence.projectId}
                            >
                              <div className="matcher-evidence-heading">
                                <strong className="matcher-evidence-title">
                                  {evidence.projectTitle}
                                </strong>
                                <div className="matcher-evidence-actions">
                                  <button
                                    className="matcher-portfolio-link"
                                    type="button"
                                    onClick={() =>
                                      showProjectInPortfolio(evidence.projectId)
                                    }
                                    aria-label={`Show in portfolio: ${evidence.projectTitle}`}
                                  >
                                    Show in portfolio
                                  </button>
                                  <Link
                                    className="matcher-evidence-link"
                                    href={`/project/${evidence.projectId}`}
                                    aria-label={`${copy.caseButton}: ${evidence.projectTitle}`}
                                  >
                                    {copy.caseButton}
                                  </Link>
                                </div>
                              </div>
                              <p className="matcher-relevance">
                                <span className="matcher-relevance-label">
                                  Why this matches
                                </span>
                                {evidence.relevance}
                              </p>
                              <p className="matcher-evidence">
                                {evidence.excerpt.length > 240
                                  ? `${evidence.excerpt.slice(0, 240).replace(/\s+\S*$/, "")}…`
                                  : evidence.excerpt}
                              </p>
                              {evidence.excerpt.length > 240 && (
                                <details className="matcher-details">
                                  <summary className="matcher-details-toggle">
                                    {copy.readContribution}
                                  </summary>
                                  <p className="matcher-details-copy">
                                    {evidence.excerpt}
                                  </p>
                                </details>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.evidence.length === 0 &&
                        item.status === "profile-match" && (
                          <p className="matcher-profile-copy">
                            {item.profileEvidence}
                          </p>
                        )}
                      {item.evidence.length === 0 &&
                        item.status === "not-assessed" && (
                          <p className="matcher-missing-copy">
                            This vacancy condition is shown separately. It
                            cannot be proven responsibly from a project case
                            study.
                          </p>
                        )}
                      {item.evidence.length === 0 &&
                        item.status === "missing" && (
                          <p className="matcher-missing-copy">
                            The portfolio contains no verified evidence for this
                            requirement. This is intentionally reported instead
                            of inferred.
                          </p>
                        )}
                      {item.evidence.length === 0 &&
                        item.status === "manual-review" && (
                          <p className="matcher-missing-copy">
                            {copy.manualReviewCopy}
                            {(() => {
                              const sourceText = result.requirementDetails.find(
                                (requirement) =>
                                  requirement.name === item.requirement,
                              )?.sourceText;
                              return sourceText ? (
                                <span className="matcher-source-text">
                                  {copy.sourceTextLabel}: “{sourceText}”
                                </span>
                              ) : null;
                            })()}
                          </p>
                        )}
                    </ScrollCase>
                  ))}
                </ol>
              </div>
            )}
            {!result.requirements.length && (
              <p className="matcher-note">{copy.noRequirements}</p>
            )}
          </div>
        )}
      </div>
    </MatcherSurface>
  );
}

function ScrollCase({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <m.li
      className="matcher-requirement"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.35 }}
    >
      {children}
    </m.li>
  );
}
