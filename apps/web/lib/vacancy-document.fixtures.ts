const ascii = (value: string) =>
  Uint8Array.from([...value].map((character) => character.charCodeAt(0)));

const concat = (...parts: Uint8Array[]) => {
  const result = new Uint8Array(
    parts.reduce((length, part) => length + part.length, 0),
  );
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
};

const uint16 = (value: number) =>
  Uint8Array.of((value >>> 8) & 0xff, value & 0xff);

const uint32 = (value: number) =>
  Uint8Array.of(
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  );

const fullBoxHeader = Uint8Array.of(0, 0, 0, 0);

const box = (type: string, payload: Uint8Array) =>
  concat(uint32(payload.length + 8), ascii(type), payload);

export const makeHeifFixture = (
  majorBrand: string,
  compatibleBrands: string[],
) => {
  const fileType = box(
    "ftyp",
    concat(ascii(majorBrand), uint32(0), ...compatibleBrands.map(ascii)),
  );
  const mediaPayload = Uint8Array.of(0x00, 0x00, 0x00, 0x00);

  const makeMeta = (mediaOffset: number) => {
    const handler = box(
      "hdlr",
      concat(fullBoxHeader, uint32(0), ascii("pict"), new Uint8Array(12)),
    );
    const primaryItem = box("pitm", concat(fullBoxHeader, uint16(1)));
    const itemInfoEntry = box(
      "infe",
      concat(
        fullBoxHeader,
        uint16(1),
        uint16(0),
        ascii("hvc1"),
        Uint8Array.of(0),
      ),
    );
    const itemInfo = box(
      "iinf",
      concat(fullBoxHeader, uint16(1), itemInfoEntry),
    );
    const itemLocation = box(
      "iloc",
      concat(
        fullBoxHeader,
        Uint8Array.of(0x44, 0),
        uint16(1),
        uint16(1),
        uint16(0),
        uint16(1),
        uint32(mediaOffset),
        uint32(mediaPayload.length),
      ),
    );
    const imageProperty = box(
      "ispe",
      concat(fullBoxHeader, uint32(1), uint32(1)),
    );
    const propertyContainer = box("ipco", imageProperty);
    const propertyAssociations = box(
      "ipma",
      concat(fullBoxHeader, uint32(1), uint16(1), Uint8Array.of(1, 1)),
    );
    const properties = box(
      "iprp",
      concat(propertyContainer, propertyAssociations),
    );

    return box(
      "meta",
      concat(
        fullBoxHeader,
        handler,
        primaryItem,
        itemInfo,
        itemLocation,
        properties,
      ),
    );
  };

  const provisionalMeta = makeMeta(0);
  const mediaOffset = fileType.length + provisionalMeta.length + 8;
  return concat(fileType, makeMeta(mediaOffset), box("mdat", mediaPayload));
};
