import { MAX_VACANCY_DOCUMENT_BYTES } from "./vacancy-document";

export const MAX_VACANCY_IMAGE_SOURCE_BYTES = 25_000_000;

const MAX_IMAGE_DIMENSION = 2_048;
const OUTPUT_QUALITIES = [0.86, 0.76, 0.66, 0.56] as const;

const imageMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

const extensionMimeTypes: Record<string, string> = {
  avif: "image/avif",
  heic: "image/heic",
  heics: "image/heic-sequence",
  heif: "image/heif",
  heifs: "image/heif-sequence",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  pdf: "application/pdf",
  png: "image/png",
  webp: "image/webp",
};

export class UnsupportedVacancyDocumentError extends Error {
  constructor() {
    super("The document type or size is not supported");
    this.name = "UnsupportedVacancyDocumentError";
  }
}

export type PreparedVacancyDocument = {
  file: File;
  fileName: string;
  mimeType: "application/pdf" | "image/jpeg";
};

const getInputMimeType = (file: File) => {
  const declaredType = file.type.toLowerCase().split(";")[0]?.trim() ?? "";
  if (declaredType === "image/jpg") return "image/jpeg";
  if (declaredType === "application/pdf" || imageMimeTypes.has(declaredType)) {
    return declaredType;
  }

  if (declaredType && declaredType !== "application/octet-stream") return null;

  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  return extensionMimeTypes[extension] ?? null;
};

const isHeifMimeType = (mimeType: string) =>
  mimeType.startsWith("image/heic") || mimeType.startsWith("image/heif");

const decodeImage = async (blob: Blob) => {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall back to the image element for browsers with partial bitmap support.
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image decoding failed"));
      image.src = objectUrl;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("Image dimensions are unavailable");
    }
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
};

type DecodedImage = Awaited<ReturnType<typeof decodeImage>>;

const encodeJpeg = (
  canvas: HTMLCanvasElement,
  source: DecodedImage["source"],
  width: number,
  height: number,
  quality: number,
) =>
  new Promise<Blob>((resolve, reject) => {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      reject(new Error("Image canvas is unavailable"));
      return;
    }
    canvas.width = width;
    canvas.height = height;
    context.drawImage(source, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== "image/jpeg") {
          reject(new Error("JPEG encoding failed"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });

const compressImage = async (source: Blob) => {
  const image = await decodeImage(source);
  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.width, image.height),
  );
  let width = Math.max(1, Math.round(image.width * scale));
  let height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");

  try {
    for (let resizeAttempt = 0; resizeAttempt < 7; resizeAttempt += 1) {
      for (const quality of OUTPUT_QUALITIES) {
        const jpeg = await encodeJpeg(
          canvas,
          image.source,
          width,
          height,
          quality,
        );
        if (jpeg.size <= MAX_VACANCY_DOCUMENT_BYTES) {
          return new File([jpeg], "vacancy-photo.jpg", {
            type: "image/jpeg",
          });
        }
      }
      width = Math.max(1, Math.floor(width * 0.8));
      height = Math.max(1, Math.floor(height * 0.8));
    }
  } finally {
    image.release();
    canvas.width = 0;
    canvas.height = 0;
  }

  throw new Error("Image could not be compressed to the upload limit");
};

const convertHeifToJpeg = async (file: File) => {
  const { default: heic2any } = await import("heic2any");
  const converted = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.92,
  });
  const jpeg = Array.isArray(converted) ? converted[0] : converted;
  if (!jpeg || jpeg.type !== "image/jpeg" || jpeg.size === 0) {
    throw new Error("HEIF image conversion failed");
  }
  return jpeg;
};

export const prepareVacancyDocument = async (
  file: File,
): Promise<PreparedVacancyDocument> => {
  const mimeType = getInputMimeType(file);
  if (!mimeType) throw new UnsupportedVacancyDocumentError();

  if (mimeType === "application/pdf") {
    if (file.size === 0 || file.size > MAX_VACANCY_DOCUMENT_BYTES) {
      throw new UnsupportedVacancyDocumentError();
    }
    return { file, fileName: file.name, mimeType };
  }

  if (file.size === 0 || file.size > MAX_VACANCY_IMAGE_SOURCE_BYTES) {
    throw new UnsupportedVacancyDocumentError();
  }

  const source = isHeifMimeType(mimeType)
    ? await convertHeifToJpeg(file)
    : file;
  const jpeg = await compressImage(source);
  return { file: jpeg, fileName: jpeg.name, mimeType: "image/jpeg" };
};
