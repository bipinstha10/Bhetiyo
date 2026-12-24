import type { FacesRepository } from "../faces/faces.interface.ts";
import type { SessionsRepository } from "../sessions/sessions.interface.ts";

export function createCleanupService(
  facesRepository: Pick<FacesRepository, "deleteExpired">,
  sessionsRepository: Pick<SessionsRepository, "deleteExpired">,
) {
  return {
    async deleteExpired(): Promise<void> {
      const faces = await facesRepository.deleteExpired();
      const sessions = await sessionsRepository.deleteExpired();

      if (faces > 0 || sessions > 0) {
        console.log(`Deleted expired data: ${faces} faces, ${sessions} logins`);
      }
    },
  };
}

export type CleanupService = ReturnType<typeof createCleanupService>;
