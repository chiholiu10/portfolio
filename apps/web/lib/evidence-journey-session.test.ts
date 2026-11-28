/** @jest-environment jsdom */

import {
  clearEvidenceJourneyResult,
  loadEvidenceJourneyResult,
  saveEvidenceJourneyResult,
} from "@/lib/evidence-journey-session";
import type { VacancyMatch } from "@portfolio/matcher-contracts";
import { beforeEach, describe, expect, it } from "@jest/globals";

const STORAGE_KEY = "portfolio:evidence-journey:v1";

const result: VacancyMatch = {
  matches: [],
  missing: [],
  mode: "keywords",
  requirementAnalysis: [],
  requirementDetails: [],
  requirements: [],
};

beforeEach(() => window.sessionStorage.clear());

describe("evidence journey session storage", () => {
  it("returns null when no journey has been stored", () => {
    expect(loadEvidenceJourneyResult()).toBeNull();
  });

  it("round-trips a validated matcher result", () => {
    saveEvidenceJourneyResult(result);

    expect(loadEvidenceJourneyResult()).toEqual(result);
  });

  it("ignores data from an unsupported storage version", () => {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ result, version: 2 }),
    );

    expect(loadEvidenceJourneyResult()).toBeNull();
  });

  it.each([
    ["malformed JSON", "{"],
    ["an invalid matcher result", JSON.stringify({ result: {}, version: 1 })],
  ])("removes %s instead of breaking the page", (_, storedValue) => {
    window.sessionStorage.setItem(STORAGE_KEY, storedValue);

    expect(loadEvidenceJourneyResult()).toBeNull();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("clears a previously stored journey", () => {
    saveEvidenceJourneyResult(result);

    clearEvidenceJourneyResult();

    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
