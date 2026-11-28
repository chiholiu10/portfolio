import { z } from "zod";

export const VACANCY_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_VACANCY_DOCUMENT_BYTES = 3_000_000;

export const vacancyDocumentRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.enum(VACANCY_DOCUMENT_MIME_TYPES),
  data: z
    .string()
    .min(1)
    .max(Math.ceil((MAX_VACANCY_DOCUMENT_BYTES * 4) / 3) + 8)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "Use valid base64 document data")
    .refine((value) => value.length % 4 === 0, "Use complete base64 data"),
});

export const vacancyDocumentResponseSchema = z.object({
  text: z.string().trim().min(40).max(8_000),
});

export const decodedDocumentSize = (base64: string) => {
  let padding = 0;
  if (base64.endsWith("==")) padding = 2;
  else if (base64.endsWith("=")) padding = 1;
  return Math.floor((base64.length * 3) / 4) - padding;
};

export const isAcceptedVacancyDocument = (
  mimeType: string,
): mimeType is (typeof VACANCY_DOCUMENT_MIME_TYPES)[number] =>
  VACANCY_DOCUMENT_MIME_TYPES.includes(
    mimeType as (typeof VACANCY_DOCUMENT_MIME_TYPES)[number],
  );

const startsWithBytes = (bytes: Uint8Array, signature: number[]) =>
  signature.every((byte, index) => bytes[index] === byte);

export const hasMatchingDocumentSignature = (
  mimeType: (typeof VACANCY_DOCUMENT_MIME_TYPES)[number],
  bytes: Uint8Array,
) => {
  if (mimeType === "application/pdf") {
    return startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]);
  }
  if (mimeType === "image/jpeg") {
    return startsWithBytes(bytes, [0xff, 0xd8, 0xff]);
  }
  if (mimeType === "image/png") {
    return startsWithBytes(
      bytes,
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    );
  }
  return (
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
};
