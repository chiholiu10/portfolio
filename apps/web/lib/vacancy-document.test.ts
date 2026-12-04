import { describe, expect, it } from "@jest/globals";

import {
  decodedDocumentSize,
  hasMatchingDocumentSignature,
  isAcceptedVacancyDocument,
  MAX_VACANCY_DOCUMENT_BYTES,
  vacancyDocumentRequestSchema,
} from "./vacancy-document";
import { makeHeifFixture } from "./vacancy-document.fixtures";

describe("vacancy document validation", () => {
  it("accepts the supported document types", () => {
    expect(isAcceptedVacancyDocument("application/pdf")).toBe(true);
    expect(isAcceptedVacancyDocument("image/png")).toBe(true);
    expect(isAcceptedVacancyDocument("image/heic")).toBe(true);
    expect(isAcceptedVacancyDocument("image/heif")).toBe(true);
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

  it("accepts complete HEIC and HEIF structures with matching brands", () => {
    const heic = makeHeifFixture("heic", ["mif1", "heic", "miaf"]);
    const heif = makeHeifFixture("mif1", ["mif1", "miaf"]);

    expect(hasMatchingDocumentSignature("image/heic", heic)).toBe(true);
    expect(hasMatchingDocumentSignature("image/heif", heif)).toBe(true);
    expect(hasMatchingDocumentSignature("image/heif", heic)).toBe(false);
    expect(hasMatchingDocumentSignature("image/heic", heif)).toBe(false);
  });

  it.each(["heic", "heix", "hevc", "hevx", "heis", "heim", "hevm", "hevs"])(
    "recognizes HEIC brand %s",
    (brand) => {
      expect(
        hasMatchingDocumentSignature(
          "image/heic",
          makeHeifFixture(brand, ["mif1"]),
        ),
      ).toBe(true);
    },
  );

  it.each(["mif1", "mif2", "msf1", "msf2"])(
    "recognizes generic HEIF brand %s",
    (brand) => {
      expect(
        hasMatchingDocumentSignature(
          "image/heif",
          makeHeifFixture(brand, ["mif1"]),
        ),
      ).toBe(true);
    },
  );

  it("rejects HEIF stubs, AVIF brands, and malformed box sizes", () => {
    const ftypOnly = Uint8Array.from([
      0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63,
      0x00, 0x00, 0x00, 0x00, 0x68, 0x65, 0x69, 0x63,
    ]);
    const validHeic = makeHeifFixture("heic", ["mif1", "heic"]);
    const truncated = validHeic.slice(0, -1);
    const malformedSize = validHeic.slice();
    malformedSize[3] = 0xff;

    expect(hasMatchingDocumentSignature("image/heic", ftypOnly)).toBe(false);
    expect(
      hasMatchingDocumentSignature(
        "image/heic",
        makeHeifFixture("avif", ["mif1", "heic"]),
      ),
    ).toBe(false);
    expect(hasMatchingDocumentSignature("image/heic", truncated)).toBe(false);
    expect(hasMatchingDocumentSignature("image/heic", malformedSize)).toBe(
      false,
    );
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
