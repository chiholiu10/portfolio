import { describe, expect, it } from "@jest/globals";

import {
  decodedDocumentSize,
  hasMatchingDocumentSignature,
  isAcceptedVacancyDocument,
  MAX_VACANCY_DOCUMENT_BYTES,
  vacancyDocumentRequestSchema,
} from "./vacancy-document";

describe("vacancy document validation", () => {
  it("accepts the supported document types", () => {
    expect(isAcceptedVacancyDocument("application/pdf")).toBe(true);
    expect(isAcceptedVacancyDocument("image/png")).toBe(true);
    expect(isAcceptedVacancyDocument("text/html")).toBe(false);
  });

  it("calculates decoded base64 size", () => {
    expect(decodedDocumentSize("SGVsbG8=")).toBe(5);
  });

  it("rejects unsupported document data", () => {
    expect(
      vacancyDocumentRequestSchema.safeParse({
        fileName: "vacancy.svg",
        mimeType: "image/svg+xml",
        data: "PHN2Zy8+",
      }).success,
    ).toBe(false);
  });

  it("keeps the upload limit below the serverless request limit", () => {
    expect(MAX_VACANCY_DOCUMENT_BYTES).toBeLessThanOrEqual(3_000_000);
  });

  it("matches trusted file signatures to the declared MIME type", () => {
    expect(
      hasMatchingDocumentSignature(
        "application/pdf",
        Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]),
      ),
    ).toBe(true);
    expect(
      hasMatchingDocumentSignature(
        "image/png",
        Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
    ).toBe(true);
  });

  it("rejects a spoofed MIME type", () => {
    expect(
      hasMatchingDocumentSignature(
        "image/png",
        new TextEncoder().encode("This is not a PNG file"),
      ),
    ).toBe(false);
  });
});
