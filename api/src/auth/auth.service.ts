import { randomUUID } from "node:crypto";
import type { PublicUser, UsersRepository } from "../users/users.interface.ts";
import type { Credentials } from "./auth.schema.ts";
import { hashPassword, verifyPassword } from "./password.ts";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function createAuthService(usersRepository: UsersRepository) {
  // Unknown emails are checked against this, so they take as long as real ones.
  const dummyHash = await hashPassword(randomUUID());

  return {
    async signUp({ email, password }: Credentials): Promise<PublicUser | null> {
      const passwordHash = await hashPassword(password);

      return usersRepository.create({
        email: normalizeEmail(email),
        passwordHash,
      });
    },

    async logIn({ email, password }: Credentials): Promise<PublicUser | null> {
      const user = await usersRepository.findByEmail(normalizeEmail(email));
      const passwordMatches = await verifyPassword(
        password,
        user?.passwordHash ?? dummyHash,
      );

      if (!user || !passwordMatches) {
        return null;
      }

      return { id: user.id, email: user.email };
    },
  };
}

export type AuthService = Awaited<ReturnType<typeof createAuthService>>;
