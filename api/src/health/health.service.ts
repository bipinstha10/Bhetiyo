import type { HealthRepository } from "./health.interface.ts";

export function createHealthService(repository: HealthRepository) {
  return {
    async isHealthy(): Promise<boolean> {
      try {
        await repository.ping();

        return true;
      } catch (error) {
        console.error("Database health check failed:", error);

        return false;
      }
    },
  };
}

export type HealthService = ReturnType<typeof createHealthService>;
