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
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalToBlob = HTMLCanvasElement.prototype.toBlob;
const canvasSizes: Array<{ width: number; height: number; quality?: number }> =
  [];

beforeEach(() => {
  canvasSizes.length = 0;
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

  it("converts HEIC to a resized JPEG before upload", async () => {
    convertHeic.mockResolvedValue(
      new Blob(["decoded heic"], { type: "image/jpeg" }),
    );
    const heic = new File(["camera image"], "camera.heic", {
      type: "image/heic",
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

  it("rejects unsupported image formats instead of sending them unchanged", async () => {
    const image = new File(["not an image"], "photo.tiff", {
      type: "image/tiff",
    });

    await expect(prepareVacancyDocument(image)).rejects.toBeInstanceOf(
      UnsupportedVacancyDocumentError,
    );
  });
});
