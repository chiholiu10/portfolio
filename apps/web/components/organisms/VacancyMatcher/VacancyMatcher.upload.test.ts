/** @jest-environment jsdom */

import { VacancyMatcher } from "@/components/organisms/VacancyMatcher/VacancyMatcher";
import type { HomeSections } from "@/lib/content-model";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createElement } from "react";

jest.mock("@/components/atoms/Motion/useScrollReveal", () => ({
  useScrollReveal: () => ({ ref: { current: null }, style: {} }),
}));

const data: HomeSections["vacancyMatcher"] = {
  section: {
    eyebrow: "Find relevant work",
    title: "Does my experience match your vacancy?",
    subtitle: "Upload or paste a vacancy.",
    arrays: {
      label: "Vacancy",
      processTitle: "How it works",
      processSteps: [
        "A deterministic taxonomy extracts concrete developer tools.",
        "Role titles and broad terms remain context, not evidence.",
        "Each accepted tool is checked against verified project claims.",
        "Missing evidence is reported instead of inferred.",
        "CI validates the rules against 100 stratified vacancies; these are regression tests, not training data.",
      ],
      uploadButton: "Upload screenshot or PDF",
      uploadHint: "PDF, JPG, PNG or WebP · maximum 3 MB",
      uploadPending: "Reading document…",
      uploadPreparing: "Preparing photo",
      uploadReading: "Reading vacancy text",
      uploadMatching: "Matching relevant projects",
      uploadReady: "Results ready",
      uploadSuccess: "Text extracted and matched automatically.",
      uploadError: "The document could not be read.",
      uploadUnsupported: "Use a supported document.",
      documentPrivacyNote:
        "Uploaded files are sent to Google Gemini and are not stored.",
      manualReviewLabel: "Manual review",
      manualReviewSummary: "developer tools require manual review.",
      manualReviewCopy:
        "This developer tool is not yet mapped to verified evidence.",
      sourceTextLabel: "Vacancy text",
      placeholder: "Paste a vacancy",
      submitButton: "Find relevant projects",
      pendingButton: "Finding projects…",
      lengthHint: "40 to 8,000 characters.",
      pendingMessage: "Comparing vacancy requirements.",
      resultsTitle: "Relevant projects",
      emptyTitle: "No relevant projects",
      aiNote: "AI-supported result.",
      keywordNote: "Deterministic result.",
      comparisonNote: "Review the evidence.",
      verificationNote: "Evaluation scope.",
      verificationLink: "Read evaluation scope",
      readContribution: "Read contribution",
      caseButton: "View case study",
      missingLabel: "Missing evidence",
      noRequirements: "No requirements found.",
      errorMessage: "The vacancy could not be analysed.",
      timeoutMessage: "The analysis timed out.",
      busyMessage: "The matcher is busy.",
      pageTitle: "Vacancy matcher",
      pageDescription: "Match a vacancy to portfolio evidence.",
      homeLink: "Back home",
    },
  },
};

const response = (body: unknown, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as Response;

const deferredResponse = () => {
  let resolve!: (value: Response) => void;
  const promise = new Promise<Response>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

const originalCreateImageBitmap = window.createImageBitmap;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalToBlob = HTMLCanvasElement.prototype.toBlob;

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string): MediaQueryList => ({
      addListener: jest.fn(),
      addEventListener: jest.fn(),
      dispatchEvent: () => true,
      matches: false,
      media: query,
      onchange: null,
      removeListener: jest.fn(),
      removeEventListener: jest.fn(),
    }),
  });
  Object.defineProperty(window, "IntersectionObserver", {
    configurable: true,
    value: jest.fn(() => ({
      disconnect: jest.fn(),
      observe: jest.fn(),
      takeRecords: jest.fn(() => []),
      unobserve: jest.fn(),
    })),
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  if (originalCreateImageBitmap) {
    Object.defineProperty(window, "createImageBitmap", {
      configurable: true,
      value: originalCreateImageBitmap,
    });
  } else {
    Reflect.deleteProperty(window, "createImageBitmap");
  }
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: originalGetContext,
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
    configurable: true,
    value: originalToBlob,
  });
  Reflect.deleteProperty(window, "fetch");
});

beforeEach(() => {
  Object.defineProperty(window, "createImageBitmap", {
    configurable: true,
    value: jest.fn(async () => ({
      width: 4_000,
      height: 3_000,
      close: jest.fn(),
    })),
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => ({ drawImage: jest.fn() }),
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
    configurable: true,
    value: function (
      callback: Parameters<HTMLCanvasElement["toBlob"]>[0],
      type?: string,
    ) {
      callback(new Blob(["normalized image"], { type }));
    },
  });
});

describe("VacancyMatcher document upload", () => {
  it("reports real upload phases and finishes with a ready state", async () => {
    const extraction = deferredResponse();
    const matching = deferredResponse();
    const fetchMock = jest
      .fn<typeof fetch>()
      .mockReturnValueOnce(extraction.promise)
      .mockReturnValueOnce(matching.promise);
    Object.defineProperty(window, "fetch", {
      configurable: true,
      value: fetchMock,
    });

    render(createElement(VacancyMatcher, { data }));
    fireEvent.change(screen.getByLabelText("Upload screenshot or PDF"), {
      target: {
        files: [
          new File(["camera image"], "vacancy.jpg", { type: "image/jpeg" }),
        ],
      },
    });

    expect(await screen.findByText("Preparing photo")).toBeTruthy();
    expect(await screen.findByText("Reading vacancy text")).toBeTruthy();

    await act(async () => {
      extraction.resolve(
        response({
          text: "Senior frontend vacancy requiring React, TypeScript, accessibility and product collaboration.",
        }),
      );
    });
    expect(await screen.findByText("Matching relevant projects")).toBeTruthy();

    await act(async () => {
      matching.resolve(
        response({
          mode: "keywords",
          requirements: [],
          requirementDetails: [],
          missing: [],
          matches: [],
          requirementAnalysis: [],
        }),
      );
    });
    const readyLabel = await screen.findByText("Results ready");
    const status = readyLabel.closest<HTMLElement>(".matcher-upload-progress");
    expect(status?.dataset.phaseComplete).toBe("true");
    expect(status?.querySelector(".matcher-upload-check")).not.toBeNull();
  });

  it.each(["file picker", "drag and drop"] as const)(
    "extracts through %s and starts matching without a submit click",
    async (interaction) => {
      const extractedText =
        "Senior frontend vacancy requiring React, TypeScript, accessibility and close product collaboration.";
      const fetchMock = jest
        .fn<typeof fetch>()
        .mockResolvedValueOnce(response({ text: extractedText }))
        .mockResolvedValueOnce(response({}, 503));
      Object.defineProperty(window, "fetch", {
        configurable: true,
        value: fetchMock,
      });

      render(createElement(VacancyMatcher, { data }));
      const file = new File(["mock image"], "vacancy.png", {
        type: "image/png",
      });
      if (interaction === "file picker") {
        fireEvent.change(screen.getByLabelText("Upload screenshot or PDF"), {
          target: { files: [file] },
        });
      } else {
        const dropZone = screen.getByRole("textbox").parentElement;
        expect(dropZone).not.toBeNull();
        fireEvent.drop(dropZone!, { dataTransfer: { files: [file] } });
      }

      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
      expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/vacancy-extract");
      expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/vacancy-match");
      expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({
        vacancy: extractedText,
      });
    },
  );

  it("normalizes a camera photo before upload and clears the file input", async () => {
    const extractedText =
      "Senior frontend vacancy requiring React, TypeScript, accessibility and close product collaboration.";
    const fetchMock = jest
      .fn<typeof fetch>()
      .mockResolvedValueOnce(response({ text: extractedText }))
      .mockResolvedValueOnce(response({}, 503));
    Object.defineProperty(window, "fetch", {
      configurable: true,
      value: fetchMock,
    });

    render(createElement(VacancyMatcher, { data }));
    const input = screen.getByLabelText(
      "Upload screenshot or PDF",
    ) as HTMLInputElement;
    const file = new File(["camera image"], "vacancy.jpg", {
      type: "image/jpeg",
    });

    fireEvent.change(input, { target: { files: [file] } });

    expect(input.value).toBe("");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(
      JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)),
    ).toMatchObject({
      fileName: "vacancy-photo.jpg",
      mimeType: "image/jpeg",
    });
  });
});
