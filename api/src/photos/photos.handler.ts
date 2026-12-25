import type { FastifyReply, FastifyRequest } from "fastify";
import type { EventParams } from "../events/events.schema.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import type { PhotoLinks } from "./photo-links.ts";
import {
  PHOTO_CONTENT_TYPE,
  PHOTO_EXTENSION,
  PHOTO_MESSAGE,
} from "./photos.constants.ts";
import type {
  EventPhotoParams,
  PhotoFileParams,
  PhotoFileQuery,
} from "./photos.schema.ts";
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

export function createListPhotosHandler(
  service: Pick<PhotosService, "list">,
  photoLinks: Pick<PhotoLinks, "create">,
) {
  return async (
    request: FastifyRequest<{ Params: EventParams }>,
    reply: FastifyReply,
  ) => {
    const photos = await service.list(request.params.eventId);

    return reply.code(HTTP_STATUS.ok).send(
      photos.map((photo) => ({
        ...photo,
        previewUrl:
          photo.status === "ready"
            ? photoLinks.create(photo.id, "preview")
            : null,
      })),
    );
  };
}

export function createDeletePhotoHandler(
  service: Pick<PhotosService, "delete">,
) {
  return async (
    request: FastifyRequest<{ Params: EventPhotoParams }>,
    reply: FastifyReply,
  ) => {
    const { eventId, photoId } = request.params;
    const deleted = await service.delete(eventId, photoId);

    if (!deleted) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: PHOTO_MESSAGE.notFound });
    }

    return reply.code(HTTP_STATUS.noContent).send();
  };
}

export function createGetPhotoFileHandler(
  service: Pick<PhotosService, "getFile">,
  photoLinks: PhotoLinks,
) {
  return async (
    request: FastifyRequest<{
      Params: PhotoFileParams;
      Querystring: PhotoFileQuery;
    }>,
    reply: FastifyReply,
  ) => {
    const { photoId, size } = request.params;
    const secondsLeft = photoLinks.secondsLeft({
      photoId,
      size,
      ...request.query,
    });

    if (secondsLeft === 0) {
      return reply
        .code(HTTP_STATUS.forbidden)
        .send({ message: PHOTO_MESSAGE.linkExpired });
    }

    const file = await service.getFile(photoId, size);

    if (!file) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: PHOTO_MESSAGE.notFound });
    }

    if (size === "original") {
      reply.header(
        "content-disposition",
        `attachment; filename="${photoId}${PHOTO_EXTENSION}"`,
      );
    }

    return reply
      .code(HTTP_STATUS.ok)
      .header("cache-control", `private, max-age=${secondsLeft}`)
      .header("x-content-type-options", "nosniff")
      .type(PHOTO_CONTENT_TYPE)
      .send(file);
  };
}
