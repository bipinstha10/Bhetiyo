import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { HTTP_MESSAGE, HTTP_STATUS } from "./http.constants.ts";

export function handleError(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const status = error.statusCode ?? HTTP_STATUS.internalServerError;

  if (status < HTTP_STATUS.internalServerError) {
    return reply.send(error);
  }

  // Drizzle's own message contains query values, so log the underlying cause.
  const cause = error.cause instanceof Error ? error.cause : error;
  console.error(
    `${request.method} ${request.routeOptions.url} failed:`,
    cause.stack,
  );

  return reply
    .code(HTTP_STATUS.internalServerError)
    .send({ message: HTTP_MESSAGE.internalServerError });
}
