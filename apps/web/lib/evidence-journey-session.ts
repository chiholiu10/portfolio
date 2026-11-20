import {
  matchResponseSchema,
  type VacancyMatch,
} from "@portfolio/matcher-contracts";

const STORAGE_KEY = "portfolio:evidence-journey:v1";

type StoredEvidenceJourney = {
  result: VacancyMatch;
  version: 1;
};

export const loadEvidenceJourneyResult = (): VacancyMatch | null => {
  try {
    const storedValue = window.sessionStorage.getItem(STORAGE_KEY);
    if (!storedValue) return null;

    const stored = JSON.parse(storedValue) as Partial<StoredEvidenceJourney>;
    if (stored.version !== 1) return null;

    const parsedResult = matchResponseSchema.safeParse(stored.result);
    if (!parsedResult.success) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return parsedResult.data;
  } catch {
    window.sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const saveEvidenceJourneyResult = (result: VacancyMatch) => {
  const stored: StoredEvidenceJourney = { result, version: 1 };
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
};

export const clearEvidenceJourneyResult = () => {
  window.sessionStorage.removeItem(STORAGE_KEY);
};
