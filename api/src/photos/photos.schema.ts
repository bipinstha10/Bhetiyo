import { PHOTO_SIGNATURE_MAX_LENGTH, PHOTO_SIZES } from "./photos.constants.ts";
import type { PhotoSize } from "./photos.interface.ts";

export interface PhotoFileParams {
  photoId: string;
  size: PhotoSize;
}

export interface PhotoFileQuery {
  expires: number;
  signature: string;
}

export const photoFileSchema = {
  params: {
    type: "object",
    required: ["photoId", "size"],
    properties: {
      photoId: { type: "string", format: "uuid" },
      size: { type: "string", enum: PHOTO_SIZES },
    },
  },
  querystring: {
    type: "object",
    required: ["expires", "signature"],
    properties: {
      expires: { type: "integer" },
      signature: { type: "string", maxLength: PHOTO_SIGNATURE_MAX_LENGTH },
    },
  },
} as const;
