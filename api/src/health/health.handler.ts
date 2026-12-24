import type { FastifyReply, FastifyRequest } from "fastify";
import { HEALTH_STATUS, HTTP_STATUS } from "./health.constants.ts";
import type { HealthService } from "./health.service.ts";

export function createHealthHandler(service: HealthService) {
  return async (_request: FastifyRequest, reply: FastifyReply) => {
    const healthy = await service.isHealthy();

    if (!healthy) {
      return reply
        .code(HTTP_STATUS.serviceUnavailable)
        .send({ status: HEALTH_STATUS.unavailable });
    }

    return reply.code(HTTP_STATUS.ok).send({ status: HEALTH_STATUS.ok });
  };
}
