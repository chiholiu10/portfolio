import { z } from "zod";

export const VACANCY_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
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

type IsoBmffBox = {
  type: string;
  payloadStart: number;
  end: number;
};

const readAscii = (bytes: Uint8Array, offset: number, length = 4) =>
  String.fromCharCode(...bytes.slice(offset, offset + length));

const parseIsoBmffBoxes = (
  bytes: Uint8Array,
  start: number,
  end: number,
): IsoBmffBox[] | null => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxes: IsoBmffBox[] = [];
  let offset = start;

  while (offset < end) {
    if (end - offset < 8 || boxes.length >= 4096) return null;

    const size32 = view.getUint32(offset);
    let headerSize = 8;
    let boxSize = size32;
    if (size32 === 1) {
      if (end - offset < 16 || view.getUint32(offset + 8) !== 0) return null;
      headerSize = 16;
      boxSize = view.getUint32(offset + 12);
    } else if (size32 === 0) {
      boxSize = end - offset;
    }

    if (boxSize < headerSize || boxSize > end - offset) return null;
    boxes.push({
      type: readAscii(bytes, offset + 4),
      payloadStart: offset + headerSize,
      end: offset + boxSize,
    });
    offset += boxSize;
  }

  return offset === end ? boxes : null;
};

const hasValidHeifMetadata = (
  bytes: Uint8Array,
  meta: IsoBmffBox,
  mdatBoxes: IsoBmffBox[],
) => {
  if (bytes[meta.payloadStart] !== 0) return false;
  const children = parseIsoBmffBoxes(bytes, meta.payloadStart + 4, meta.end);
  if (!children) return false;

  const one = (type: string) => {
    const matches = children.filter((box) => box.type === type);
    return matches.length === 1 ? matches[0] : undefined;
  };
  const handler = one("hdlr");
  const primaryItem = one("pitm");
  const information = one("iinf");
  const locations = one("iloc");
  const properties = one("iprp");
  if (!handler || !primaryItem || !information || !locations || !properties) {
    return false;
  }

  if (
    handler.end - handler.payloadStart < 24 ||
    bytes[handler.payloadStart] !== 0 ||
    readAscii(bytes, handler.payloadStart + 8) !== "pict"
  ) {
    return false;
  }

  const primaryVersion = bytes[primaryItem.payloadStart];
  if (
    primaryVersion > 1 ||
    primaryItem.end - primaryItem.payloadStart < (primaryVersion === 0 ? 6 : 8)
  ) {
    return false;
  }

  const informationVersion = bytes[information.payloadStart];
  const countWidth = informationVersion === 0 ? 2 : 4;
  if (
    informationVersion > 1 ||
    information.end - information.payloadStart < 4 + countWidth
  ) {
    return false;
  }
  const informationView = new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength,
  );
  const itemCount =
    countWidth === 2
      ? informationView.getUint16(information.payloadStart + 4)
      : informationView.getUint32(information.payloadStart + 4);
  const itemBoxes = parseIsoBmffBoxes(
    bytes,
    information.payloadStart + 4 + countWidth,
    information.end,
  );
  if (
    itemCount === 0 ||
    !itemBoxes ||
    itemBoxes.filter((box) => box.type === "infe").length !== itemCount ||
    itemBoxes.some(
      (box) => box.type === "infe" && box.end - box.payloadStart < 13,
    )
  ) {
    return false;
  }

  const locationVersion = bytes[locations.payloadStart];
  const locationCountWidth = locationVersion === 0 ? 2 : 4;
  if (
    locationVersion > 2 ||
    locations.end - locations.payloadStart < 6 + locationCountWidth
  ) {
    return false;
  }
  const locationCount =
    locationCountWidth === 2
      ? informationView.getUint16(locations.payloadStart + 6)
      : informationView.getUint32(locations.payloadStart + 6);
  if (locationCount === 0) return false;

  const propertyBoxes = parseIsoBmffBoxes(
    bytes,
    properties.payloadStart,
    properties.end,
  );
  if (!propertyBoxes) return false;
  const propertyContainer = propertyBoxes.find((box) => box.type === "ipco");
  const propertyAssociations = propertyBoxes.find((box) => box.type === "ipma");
  if (!propertyContainer || !propertyAssociations) return false;
  const containedProperties = parseIsoBmffBoxes(
    bytes,
    propertyContainer.payloadStart,
    propertyContainer.end,
  );
  if (!containedProperties?.length) return false;
  if (
    propertyAssociations.end - propertyAssociations.payloadStart < 12 ||
    informationView.getUint32(propertyAssociations.payloadStart + 4) === 0
  ) {
    return false;
  }

  return mdatBoxes.some((box) => box.end > box.payloadStart);
};

const hasValidHeifStructure = (
  mimeType: "image/heic" | "image/heif",
  bytes: Uint8Array,
) => {
  const boxes = parseIsoBmffBoxes(bytes, 0, bytes.length);
  if (!boxes) return false;

  const fileTypes = boxes.filter((box) => box.type === "ftyp");
  const metadata = boxes.filter((box) => box.type === "meta");
  const mediaData = boxes.filter((box) => box.type === "mdat");
  if (
    fileTypes.length !== 1 ||
    metadata.length !== 1 ||
    mediaData.length === 0
  ) {
    return false;
  }

  const fileType = fileTypes[0];
  const fileTypeLength = fileType.end - fileType.payloadStart;
  if (fileTypeLength < 12 || (fileTypeLength - 8) % 4 !== 0) return false;

  const compatibleBrands: string[] = [];
  for (
    let offset = fileType.payloadStart + 8;
    offset < fileType.end;
    offset += 4
  ) {
    compatibleBrands.push(readAscii(bytes, offset));
  }
  const majorBrand = readAscii(bytes, fileType.payloadStart);
  const brands = [majorBrand, ...compatibleBrands];
  if (brands.some((brand) => brand === "avif" || brand === "avis"))
    return false;

  const heicBrands = new Set([
    "heic",
    "heix",
    "hevc",
    "hevx",
    "heis",
    "heim",
    "hevm",
    "hevs",
  ]);
  const heifBrands = new Set(["mif1", "mif2", "msf1", "msf2"]);
  const matchesMime =
    mimeType === "image/heic"
      ? brands.some((brand) => heicBrands.has(brand))
      : heifBrands.has(majorBrand);

  return matchesMime && hasValidHeifMetadata(bytes, metadata[0], mediaData);
};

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
  if (mimeType === "image/heic" || mimeType === "image/heif") {
    return hasValidHeifStructure(mimeType, bytes);
  }
  if (bytes.length < 12) return false;
  return (
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
};
