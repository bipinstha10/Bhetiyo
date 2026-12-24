import type { PublicUser } from "../users/users.interface.ts";

export interface NewSession {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}

export interface SessionsRepository {
  create(session: NewSession): Promise<void>;
  findUser(tokenHash: string): Promise<PublicUser | null>;
  delete(tokenHash: string): Promise<void>;
  deleteExpired(): Promise<number>;
}
