import type { FastifyReply, FastifyRequest } from "fastify";
import { HTTP_STATUS } from "../http.constants.ts";
import { AUTH_MESSAGE } from "./auth.constants.ts";
import {
  SESSION_COOKIE_NAME,
  SESSION_LIFETIME_SECONDS,
} from "../sessions/sessions.constants.ts";
import type { Credentials } from "./auth.schema.ts";
import type { AuthService } from "./auth.service.ts";
import type { SessionsService } from "../sessions/sessions.service.ts";
interface LoginDependencies {
  authService: AuthService;
  sessionsService: SessionsService;
  cookieSecure: boolean;
}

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

export function createLoginHandler({
  authService,
  sessionsService,
  cookieSecure,
}: LoginDependencies) {
  return async (
    request: FastifyRequest<{ Body: Credentials }>,
    reply: FastifyReply,
  ) => {
    const user = await authService.logIn(request.body);

    if (!user) {
      return reply
        .code(HTTP_STATUS.unauthorized)
        .send({ message: AUTH_MESSAGE.invalidCredentials });
    }

    const token = await sessionsService.start(user.id);

    return reply
      .setCookie(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: cookieSecure,
        path: "/",
        maxAge: SESSION_LIFETIME_SECONDS,
      })
      .code(HTTP_STATUS.ok)
      .send(user);
  };
}

export function createMeHandler() {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    return reply.code(HTTP_STATUS.ok).send(request.user);
  };
}

export function createLogoutHandler(sessionsService: SessionsService) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.cookies[SESSION_COOKIE_NAME];

    if (token) {
      await sessionsService.end(token);
    }

    return reply
      .clearCookie(SESSION_COOKIE_NAME, { path: "/" })
      .code(HTTP_STATUS.noContent)
      .send();
  };
}
