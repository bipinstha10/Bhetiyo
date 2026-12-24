import type { FastifyReply, FastifyRequest } from "fastify";
import { getCurrentUser } from "../auth/require-user.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import { EVENT_MESSAGE } from "./events.constants.ts";
import type { EventParams } from "./events.schema.ts";
import type { EventsService } from "./events.service.ts";

export function createRequireOwnedEvent(service: EventsService) {
  return async (
    request: FastifyRequest<{ Params: EventParams }>,
    reply: FastifyReply,
  ) => {
    const user = getCurrentUser(request);
    const event = await service.get(user.id, request.params.eventId);

    if (!event) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.notFound });
    }
  };
}
