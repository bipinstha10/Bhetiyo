import type { FastifyReply, FastifyRequest } from "fastify";
import { getCurrentUser } from "../auth/require-user.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import { EVENT_MESSAGE } from "./events.constants.ts";
import type { EventDetails } from "./events.interface.ts";
import type { EventParams, GuestParams } from "./events.schema.ts";
import type { EventsService } from "./events.service.ts";

export function createCreateEventHandler(service: EventsService) {
  return async (
    request: FastifyRequest<{ Body: EventDetails }>,
    reply: FastifyReply,
  ) => {
    const user = getCurrentUser(request);
    const event = await service.create(user.id, request.body);

    return reply.code(HTTP_STATUS.created).send(event);
  };
}

export function createListEventsHandler(service: EventsService) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = getCurrentUser(request);
    const events = await service.list(user.id);

    return reply.code(HTTP_STATUS.ok).send(events);
  };
}

export function createGetEventHandler(service: EventsService) {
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

    return reply.code(HTTP_STATUS.ok).send(event);
  };
}

export function createUpdateEventHandler(
  service: Pick<EventsService, "update">,
) {
  return async (
    request: FastifyRequest<{ Params: EventParams; Body: EventDetails }>,
    reply: FastifyReply,
  ) => {
    const user = getCurrentUser(request);
    const event = await service.update(
      user.id,
      request.params.eventId,
      request.body,
    );

    if (!event) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.notFound });
    }

    return reply.code(HTTP_STATUS.ok).send(event);
  };
}

export function createDeleteEventHandler(
  service: Pick<EventsService, "delete">,
) {
  return async (
    request: FastifyRequest<{ Params: EventParams }>,
    reply: FastifyReply,
  ) => {
    const user = getCurrentUser(request);
    const deleted = await service.delete(user.id, request.params.eventId);

    if (!deleted) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.notFound });
    }

    return reply.code(HTTP_STATUS.noContent).send();
  };
}

export function createReplaceGuestLinkHandler(service: EventsService) {
  return async (
    request: FastifyRequest<{ Params: EventParams }>,
    reply: FastifyReply,
  ) => {
    const user = getCurrentUser(request);
    const guestToken = await service.replaceGuestToken(
      user.id,
      request.params.eventId,
    );

    if (!guestToken) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.notFound });
    }

    return reply.code(HTTP_STATUS.created).send({ guestToken });
  };
}

export function createGetGuestEventHandler(service: EventsService) {
  return async (
    request: FastifyRequest<{ Params: GuestParams }>,
    reply: FastifyReply,
  ) => {
    const event = await service.getByGuestToken(request.params.guestToken);

    if (!event) {
      return reply
        .code(HTTP_STATUS.notFound)
        .send({ message: EVENT_MESSAGE.guestLinkNotFound });
    }

    // Guests only need to see that they opened the right event.
    return reply
      .code(HTTP_STATUS.ok)
      .send({ name: event.name, date: event.date });
  };
}
