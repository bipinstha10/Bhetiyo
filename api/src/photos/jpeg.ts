import { JPEG_MARKER, JPEG_NON_FRAME_MARKERS } from "./photos.constants.ts";

const MARKER_BYTES = 2;
const SEGMENT_HEADER_BYTES = 4;
const HEIGHT_OFFSET = 5;
const WIDTH_OFFSET = 7;
const FRAME_BYTES = 9;

function isFrameMarker(marker: number): boolean {
  return (
    marker >= JPEG_MARKER.firstFrame &&
    marker <= JPEG_MARKER.lastFrame &&
    !JPEG_NON_FRAME_MARKERS.includes(marker)
  );
}

function hasImageSize(data: Buffer, offset: number): boolean {
  return (
    offset + FRAME_BYTES <= data.length &&
    data.readUInt16BE(offset + HEIGHT_OFFSET) > 0 &&
    data.readUInt16BE(offset + WIDTH_OFFSET) > 0
  );
}

export function isJpeg(data: Buffer): boolean {
  if (
    data[0] !== JPEG_MARKER.prefix ||
    data[1] !== JPEG_MARKER.startOfImage
  ) {
    return false;
  }

  let offset = MARKER_BYTES;
  let foundFrame = false;

  while (offset + SEGMENT_HEADER_BYTES <= data.length) {
    if (data[offset] !== JPEG_MARKER.prefix) {
      return false;
    }

    const marker = data[offset + 1];

    // Extra prefix bytes are allowed as padding before a marker.
    if (marker === JPEG_MARKER.prefix) {
      offset += 1;
      continue;
    }

    const segmentEnd =
      offset + MARKER_BYTES + data.readUInt16BE(offset + MARKER_BYTES);

    if (marker === JPEG_MARKER.startOfScan) {
      return foundFrame && segmentEnd < data.length;
    }

    if (isFrameMarker(marker)) {
      if (!hasImageSize(data, offset)) {
        return false;
      }

      foundFrame = true;
    }

    offset = segmentEnd;
  }

  return false;
}
