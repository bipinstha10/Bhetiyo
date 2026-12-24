import type { FastifyReply, FastifyRequest } from "fastify";
import { EVENT_MESSAGE } from "../events/events.constants.ts";
import type { GuestParams } from "../events/events.schema.ts";
import type { EventsService } from "../events/events.service.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import type { PhotoLinks } from "../photos/photo-links.ts";
import {
  CONSENT_GIVEN,
  SEARCH_MESSAGE,
  SELFIE_MAX_BYTES,
} from "./search.constants.ts";
import type { SearchResult } from "./search.interface.ts";
import type { SearchService } from "./search.service.ts";

export interface SearchQuery {
  consent?: string;
}

const FAILURE_STATUS: Record<
  Exclude<SearchResult["status"], "found">,
  number
> = {
  unreadable: HTTP_STATUS.unsupportedMediaType,
  noFace: HTTP_STATUS.unprocessableContent,
  severalFaces: HTTP_STATUS.unprocessableContent,
  unavailable: HTTP_STATUS.serviceUnavailable,
};

export function createSearchHandler(
  eventsService: Pick<EventsService, "getByGuestToken">,
  searchService: SearchService,
  photoLinks: Pick<PhotoLinks, "create">,
) {
  return async (
    request: FastifyRequest<{ Params: GuestParams; Querystring: SearchQuery }>,
    reply: FastifyReply,
  ) => {
    const event = await eventsService.getByGuestToken(
      request.params.guestToken,
    );

    if (!event) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.guestLinkNotFound });
    }

    // Consent comes in the address so it is checked before the selfie is read.
    if (request.query.consent !== CONSENT_GIVEN) {
      return reply
        .code(HTTP_STATUS.forbidden)
        .send({ message: SEARCH_MESSAGE.consentRequired });
    }

    const file = await request.file({ limits: { fileSize: SELFIE_MAX_BYTES } });

    if (!file) {
      return reply
        .code(HTTP_STATUS.badRequest)
        .send({ message: SEARCH_MESSAGE.selfieMissing });
    }

    const result = await searchService.search(event.id, await file.toBuffer());

    if (result.status !== "found") {
      return reply
        .code(FAILURE_STATUS[result.status])
        .send({ message: SEARCH_MESSAGE[result.status] });
    }

    const photos = result.photoIds.map((id) => ({
      id,
      previewUrl: photoLinks.create(id, "preview"),
      originalUrl: photoLinks.create(id, "original"),
    }));

    return reply.code(HTTP_STATUS.ok).send({ photos });
  };
}
