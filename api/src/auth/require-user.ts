import type { FastifyReply, FastifyRequest } from "fastify";
import { HTTP_STATUS } from "../http.constants.ts";
import { SESSION_COOKIE_NAME } from "../sessions/sessions.constants.ts";
import type { SessionsService } from "../sessions/sessions.service.ts";
import type { PublicUser } from "../users/users.interface.ts";
import { AUTH_MESSAGE } from "./auth.constants.ts";

declare module "fastify" {
  interface FastifyRequest {
    user: PublicUser | null;
  }
}

export function createRequireUser(sessionsService: SessionsService) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.cookies[SESSION_COOKIE_NAME];
    const user = token ? await sessionsService.getUser(token) : null;

    if (!user) {
      return reply
        .code(HTTP_STATUS.unauthorized)
        .send({ message: AUTH_MESSAGE.loginRequired });
    }

    request.user = user;
  };
}

export function getCurrentUser(request: {
  user: PublicUser | null;
}): PublicUser {
  if (!request.user) {
    throw new Error("This route is missing the requireUser check");
  }

  return request.user;
}
