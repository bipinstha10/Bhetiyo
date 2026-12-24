import { createHash, randomBytes } from "node:crypto";
import {
  SESSION_LIFETIME_SECONDS,
  SESSION_TOKEN_BYTES,
} from "./sessions.constants.ts";
import type { SessionsRepository } from "./sessions.interface.ts";
import type { PublicUser } from "../users/users.interface.ts";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionsService(repository: SessionsRepository) {
  return {
    async start(userId: string): Promise<string> {
      const token = randomBytes(SESSION_TOKEN_BYTES).toString("base64url");
      const expiresAt = new Date(Date.now() + SESSION_LIFETIME_SECONDS * 1000);

      await repository.create({
        tokenHash: hashToken(token),
        userId,
        expiresAt,
      });

      return token;
    },
    async getUser(token: string): Promise<PublicUser | null> {
      return repository.findUser(hashToken(token));
    },

    async end(token: string): Promise<void> {
      await repository.delete(hashToken(token));
    },
  };
}

export type SessionsService = ReturnType<typeof createSessionsService>;
