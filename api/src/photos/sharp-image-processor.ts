import sharp from "sharp";
import { PREVIEW_MAX_PIXELS, PREVIEW_QUALITY } from "./photos.constants.ts";
import type { ImageProcessor } from "./photos.interface.ts";

export function createSharpImageProcessor(): ImageProcessor {
  return {
    async createPreview(original) {
      // sharp leaves out metadata such as GPS unless asked to keep it.
      return sharp(original, { failOn: "error" })
        .rotate()
        .resize({
          width: PREVIEW_MAX_PIXELS,
          height: PREVIEW_MAX_PIXELS,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: PREVIEW_QUALITY })
        .toBuffer();
    },
  };
}
