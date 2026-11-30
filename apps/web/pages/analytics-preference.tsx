import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { breakpoint } from "@/styles/Breakpoint";

const PreferencePage = styled.main.attrs({ className: "ui-main" })`
  box-sizing: border-box;
  width: min(720px, calc(100% - 40px));
  min-height: 100svh;
  margin: 0 auto;
  padding: 72px 0;
  color: var(--text-heading);
  ${breakpoint.lg`
    padding-top: 112px;
    padding-bottom: 112px;
  `}
  .preference-eyebrow {
    margin: 0 0 12px;
    color: var(--text-eyebrow);
    font-size: var(--font-label);
    font-weight: 650;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .preference-title {
    margin: 0;
    color: var(--text-display);
    font-size: var(--font-section);
    font-weight: 650;
    line-height: 1.15;
    letter-spacing: -0.03em;
  }
  .preference-copy,
  .preference-status {
    margin: 20px 0 0;
    color: var(--text-body);
    font-size: var(--font-body);
    line-height: 1.75;
  }
  .preference-status {
    padding: 16px;
    border-inline-start: 2px solid var(--accent);
    background: rgba(var(--accent-rgb), 0.06);
  }
  .preference-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 28px;
  }
  .preference-button,
  .preference-link {
    min-height: 46px;
    padding: 0 18px;
    border: 1px solid var(--accent);
    border-radius: 8px;
    font: inherit;
    font-size: var(--font-small);
    font-weight: 650;
    text-decoration: none;
  }
  .preference-button {
    background: var(--accent);
    color: #fff;
  }
  .preference-button:disabled {
    opacity: 0.6;
  }
  .preference-link {
    display: inline-flex;
    align-items: center;
    color: var(--text-heading);
    background: transparent;
  }
`;

export default function AnalyticsPreferencePage() {
  const [excluded, setExcluded] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void fetch("/api/analytics-preference", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { excluded?: unknown }) =>
        setExcluded(data.excluded === true),
      )
      .catch(() => setExcluded(false));
  }, []);

  const updatePreference = async () => {
    setPending(true);
    try {
      const response = await fetch("/api/analytics-preference", {
        method: excluded ? "DELETE" : "POST",
      });
      if (!response.ok) throw new Error("Preference update failed");
      const data = (await response.json()) as { excluded: boolean };
      setExcluded(data.excluded);
    } finally {
      setPending(false);
    }
  };

  let status = "Checking this browser…";
  if (excluded === true)
    status = "This browser is excluded from vacancy matcher analytics.";
  if (excluded === false)
    status = "This browser is currently included in anonymous usage totals.";

  let buttonLabel = "Exclude this browser";
  if (pending) buttonLabel = "Saving…";
  else if (excluded) buttonLabel = "Include this browser";

  return (
    <PreferencePage>
      <Head>
        <title>Analytics preference | Chiho Liu</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <p className="preference-eyebrow">Privacy control</p>
      <h1 className="preference-title">Vacancy matcher analytics</h1>
      <p className="preference-copy">
        Exclude this browser from anonymous vacancy matcher usage statistics.
        The matcher continues to work normally and no login is required.
      </p>
      <p className="preference-status" role="status">
        {status}
      </p>
      <div className="preference-actions">
        <button
          className="preference-button"
          type="button"
          disabled={pending || excluded === null}
          onClick={() => void updatePreference()}
        >
          {buttonLabel}
        </button>
        <Link className="preference-link" href="/match">
          Back to the matcher
        </Link>
      </div>
    </PreferencePage>
  );
}
