import type { FastifyReply, FastifyRequest } from "fastify";
import { HTTP_STATUS } from "../http.constants.ts";
import { AUTH_MESSAGE } from "./auth.constants.ts";
import type { Credentials } from "./auth.schema.ts";
import type { AuthService } from "./auth.service.ts";

export function createSignupHandler(service: AuthService) {
  return async (
    request: FastifyRequest<{ Body: Credentials }>,
    reply: FastifyReply,
  ) => {
    const user = await service.signUp(request.body);

    if (!user) {
      return reply
        .code(HTTP_STATUS.conflict)
        .send({ message: AUTH_MESSAGE.emailTaken });
    }

    return reply.code(HTTP_STATUS.created).send(user);
  };
}

export function createLoginHandler(service: AuthService) {
  return async (
    request: FastifyRequest<{ Body: Credentials }>,
    reply: FastifyReply,
  ) => {
    const user = await service.logIn(request.body);

    if (!user) {
      return reply
        .code(HTTP_STATUS.unauthorized)
        .send({ message: AUTH_MESSAGE.invalidCredentials });
    }

    return reply.code(HTTP_STATUS.ok).send(user);
  };
}
