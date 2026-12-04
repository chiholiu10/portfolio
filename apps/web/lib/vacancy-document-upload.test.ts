/** @jest-environment jsdom */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  MAX_VACANCY_IMAGE_SOURCE_BYTES,
  MAX_VACANCY_IMAGE_PIXELS,
  prepareVacancyDocument,
  UnsupportedVacancyDocumentError,
} from "./vacancy-document-upload";
import { MAX_VACANCY_DOCUMENT_BYTES } from "./vacancy-document";

jest.mock("heic2any", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const convertHeic = jest.mocked(
  (jest.requireMock("heic2any") as typeof import("heic2any")).default,
);
const originalCreateImageBitmap = window.createImageBitmap;
const originalImage = window.Image;
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalToBlob = HTMLCanvasElement.prototype.toBlob;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;
const bitmapClose = jest.fn();
const canvasSizes: Array<{ width: number; height: number; quality?: number }> =
  [];

beforeEach(() => {
  canvasSizes.length = 0;
  Object.defineProperty(window, "createImageBitmap", {
    configurable: true,
    value: jest.fn(async () => ({
      width: 4_000,
      height: 3_000,
      close: bitmapClose,
    })),
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => ({ drawImage: jest.fn() }),
  });
  Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
    configurable: true,
    value: function (
      this: HTMLCanvasElement,
      callback: Parameters<HTMLCanvasElement["toBlob"]>[0],
      type?: string,
      quality?: number,
    ) {
      canvasSizes.push({ width: this.width, height: this.height, quality });
      callback(new Blob(["compressed photo"], { type }));
    },
  });
});

afterEach(() => {
  convertHeic.mockReset();
  bitmapClose.mockReset();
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
  Object.defineProperty(window, "Image", {
    configurable: true,
    value: originalImage,
  });
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    value: originalCreateObjectURL,
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    value: originalRevokeObjectURL,
  });
});

describe("vacancy document preparation", () => {
  it("keeps PDFs intact and within the existing API size limit", async () => {
    const pdf = new File(["%PDF-1.7"], "vacancy.pdf", {
      type: "application/pdf",
    });

    await expect(prepareVacancyDocument(pdf)).resolves.toEqual({
      file: pdf,
      fileName: "vacancy.pdf",
      mimeType: "application/pdf",
    });
    expect(window.createImageBitmap).not.toHaveBeenCalled();
  });

  it("uses the filename extension when the phone omits its MIME type", async () => {
    const pdf = new File(["%PDF-1.7"], "vacancy.pdf", { type: "" });

    await expect(prepareVacancyDocument(pdf)).resolves.toMatchObject({
      fileName: "vacancy.pdf",
      mimeType: "application/pdf",
    });
  });

  it("uses a known filename extension for vendor-specific phone MIME types", async () => {
    const photo = new File(["camera image"], "VACANCY.JPG", {
      type: "image/x-jpeg",
    });

    await expect(prepareVacancyDocument(photo)).resolves.toMatchObject({
      fileName: "vacancy-photo.jpg",
      mimeType: "image/jpeg",
    });
  });

  it("rejects PDFs that exceed the API request limit", async () => {
    const pdf = new File(["%PDF-1.7"], "vacancy.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(pdf, "size", {
      configurable: true,
      value: MAX_VACANCY_DOCUMENT_BYTES + 1,
    });

    await expect(prepareVacancyDocument(pdf)).rejects.toBeInstanceOf(
      UnsupportedVacancyDocumentError,
    );
  });

  it("converts HEIC to a resized JPEG before upload", async () => {
    convertHeic.mockResolvedValue(
      new Blob(["decoded heic"], { type: "image/jpeg" }),
    );
    const heic = new File(["camera image"], "camera.heic", {
      type: "application/octet-stream",
    });

    const prepared = await prepareVacancyDocument(heic);

    expect(convertHeic).toHaveBeenCalledWith(
      expect.objectContaining({
        blob: heic,
        toType: "image/jpeg",
      }),
    );
    expect(canvasSizes[0]).toMatchObject({ width: 2_048, height: 1_536 });
    expect(prepared).toMatchObject({
      fileName: "vacancy-photo.jpg",
      mimeType: "image/jpeg",
    });
  });

  it("accepts HEIC converter frame arrays", async () => {
    convertHeic.mockResolvedValue([
      new Blob(["decoded frame"], { type: "image/jpeg" }),
    ]);
    const heic = new File(["camera image"], "camera.heic", {
      type: "image/heic",
    });

    await expect(prepareVacancyDocument(heic)).resolves.toMatchObject({
      mimeType: "image/jpeg",
    });
  });

  it("uploads a small HEIC original when conversion is unavailable", async () => {
    convertHeic.mockResolvedValue(
      new Blob(["not jpeg"], { type: "image/png" }),
    );
    const heic = new File(["camera image"], "camera.heic", {
      type: "image/heic",
    });

    await expect(prepareVacancyDocument(heic)).resolves.toEqual({
      file: heic,
      fileName: "camera.heic",
      mimeType: "image/heic",
    });
  });

  it("accepts large camera originals but rejects inputs beyond the safe decode limit", async () => {
    const cameraPhoto = new File(["large camera original"], "camera.jpg", {
      type: "image/jpeg",
    });
    Object.defineProperty(cameraPhoto, "size", {
      configurable: true,
      value: 8_000_000,
    });
    const oversizedPhoto = new File(["x"], "camera.jpg", {
      type: "image/jpeg",
    });
    Object.defineProperty(oversizedPhoto, "size", {
      configurable: true,
      value: MAX_VACANCY_IMAGE_SOURCE_BYTES + 1,
    });

    const prepared = await prepareVacancyDocument(cameraPhoto);
    expect(prepared.mimeType).toBe("image/jpeg");
    expect(prepared.file.size).toBeLessThanOrEqual(MAX_VACANCY_DOCUMENT_BYTES);
    expect(canvasSizes[0]).toMatchObject({ width: 2_048, height: 1_536 });
    await expect(prepareVacancyDocument(oversizedPhoto)).rejects.toBeInstanceOf(
      UnsupportedVacancyDocumentError,
    );
  });

  it("rejects images with unsafe decoded pixel dimensions", async () => {
    Object.defineProperty(window, "createImageBitmap", {
      configurable: true,
      value: jest.fn(async () => ({
        width: MAX_VACANCY_IMAGE_PIXELS,
        height: 2,
        close: bitmapClose,
      })),
    });

    await expect(
      prepareVacancyDocument(
        new File(["compressed image"], "camera.jpg", {
          type: "image/jpeg",
        }),
      ),
    ).rejects.toBeInstanceOf(UnsupportedVacancyDocumentError);
    expect(bitmapClose).toHaveBeenCalledTimes(1);
  });

  it("reduces dimensions when JPEG quality alone cannot meet the upload limit", async () => {
    const oversizedJpeg = new Blob(["x"], { type: "image/jpeg" });
    Object.defineProperty(oversizedJpeg, "size", {
      configurable: true,
      value: MAX_VACANCY_DOCUMENT_BYTES + 1,
    });
    Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
      configurable: true,
      value: function (
        this: HTMLCanvasElement,
        callback: Parameters<HTMLCanvasElement["toBlob"]>[0],
        type?: string,
        quality?: number,
      ) {
        canvasSizes.push({ width: this.width, height: this.height, quality });
        callback(
          this.width > 1_638
            ? oversizedJpeg
            : new Blob(["compressed photo"], { type }),
        );
      },
    });

    const prepared = await prepareVacancyDocument(
      new File(["large photo"], "camera.jpg", { type: "image/jpeg" }),
    );

    expect(canvasSizes.slice(0, 4).every(({ width }) => width === 2_048)).toBe(
      true,
    );
    expect(canvasSizes[4]?.width).toBe(1_638);
    expect(prepared.file.size).toBeLessThanOrEqual(MAX_VACANCY_DOCUMENT_BYTES);
  });

  it("uploads a small original when the browser has no 2D canvas context", async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: () => null,
    });

    const image = new File(["image"], "camera.jpg", { type: "image/jpeg" });
    await expect(prepareVacancyDocument(image)).resolves.toEqual({
      file: image,
      fileName: "camera.jpg",
      mimeType: "image/jpeg",
    });
    expect(bitmapClose).toHaveBeenCalledTimes(1);
  });

  it("uploads a small original when the browser cannot encode JPEG data", async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
      configurable: true,
      value: function (callback: Parameters<HTMLCanvasElement["toBlob"]>[0]) {
        callback(null);
      },
    });

    const image = new File(["image"], "camera.jpg", { type: "image/jpeg" });
    await expect(prepareVacancyDocument(image)).resolves.toEqual({
      file: image,
      fileName: "camera.jpg",
      mimeType: "image/jpeg",
    });
    expect(bitmapClose).toHaveBeenCalledTimes(1);
  });

  it("falls back to the image element when ImageBitmap decoding is unavailable", async () => {
    Object.defineProperty(window, "createImageBitmap", {
      configurable: true,
      value: undefined,
    });
    const revokeObjectURL = jest.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: jest.fn(() => "blob:vacancy-photo"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    });
    class ImageElementFallback {
      naturalWidth = 800;
      naturalHeight = 600;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(_value: string) {
        this.onload?.();
      }
    }
    Object.defineProperty(window, "Image", {
      configurable: true,
      value: ImageElementFallback,
    });

    await expect(
      prepareVacancyDocument(
        new File(["image"], "camera.jpg", { type: "image/jpeg" }),
      ),
    ).resolves.toMatchObject({ mimeType: "image/jpeg" });
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:vacancy-photo");
  });

  it("releases the image URL and uploads a small original when decoding fails", async () => {
    Object.defineProperty(window, "createImageBitmap", {
      configurable: true,
      value: undefined,
    });
    const revokeObjectURL = jest.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: jest.fn(() => "blob:broken-photo"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    });
    class ImageElementFallback {
      naturalWidth = 0;
      naturalHeight = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(_value: string) {
        this.onerror?.();
      }
    }
    Object.defineProperty(window, "Image", {
      configurable: true,
      value: ImageElementFallback,
    });

    const image = new File(["broken"], "camera.jpg", { type: "image/jpeg" });
    await expect(prepareVacancyDocument(image)).resolves.toEqual({
      file: image,
      fileName: "camera.jpg",
      mimeType: "image/jpeg",
    });
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:broken-photo");
  });

  it("rejects images that remain over the upload limit after repeated resizing", async () => {
    const oversizedJpeg = new Blob(["x"], { type: "image/jpeg" });
    Object.defineProperty(oversizedJpeg, "size", {
      configurable: true,
      value: MAX_VACANCY_DOCUMENT_BYTES + 1,
    });
    Object.defineProperty(HTMLCanvasElement.prototype, "toBlob", {
      configurable: true,
      value: function (
        this: HTMLCanvasElement,
        callback: Parameters<HTMLCanvasElement["toBlob"]>[0],
        _type?: string,
        quality?: number,
      ) {
        canvasSizes.push({ width: this.width, height: this.height, quality });
        callback(oversizedJpeg);
      },
    });

    const image = new File(["image"], "camera.jpg", { type: "image/jpeg" });
    Object.defineProperty(image, "size", {
      configurable: true,
      value: MAX_VACANCY_DOCUMENT_BYTES + 1,
    });
    await expect(prepareVacancyDocument(image)).rejects.toThrow(
      "Image could not be compressed to the upload limit",
    );
    expect(canvasSizes).toHaveLength(28);
    expect(bitmapClose).toHaveBeenCalledTimes(1);
  });

  it("rejects unsupported image formats instead of sending them unchanged", async () => {
    const image = new File(["not an image"], "photo.tiff", {
      type: "image/tiff",
    });

    await expect(prepareVacancyDocument(image)).rejects.toBeInstanceOf(
      UnsupportedVacancyDocumentError,
    );
  });
});
