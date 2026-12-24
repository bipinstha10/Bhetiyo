import type { FastifyReply, FastifyRequest } from "fastify";
import type { EventParams } from "../events/events.schema.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import { PHOTO_MESSAGE } from "./photos.constants.ts";
import type { PhotosService } from "./photos.service.ts";

export function createUploadPhotoHandler(service: PhotosService) {
  return async (
    request: FastifyRequest<{ Params: EventParams }>,
    reply: FastifyReply,
  ) => {
    const file = await request.file();

    if (!file) {
      return reply
        .code(HTTP_STATUS.badRequest)
        .send({ message: PHOTO_MESSAGE.missing });
    }

    const result = await service.upload(
      request.params.eventId,
      await file.toBuffer(),
    );

    if (result.status === "notJpeg") {
      return reply
        .code(HTTP_STATUS.unsupportedMediaType)
        .send({ message: PHOTO_MESSAGE.notJpeg });
    }

    if (result.status === "duplicate") {
      return reply
        .code(HTTP_STATUS.conflict)
        .send({ message: PHOTO_MESSAGE.duplicate });
    }

    return reply.code(HTTP_STATUS.created).send(result.photo);
  };
}
