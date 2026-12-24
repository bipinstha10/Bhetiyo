import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";
import { promisify } from "node:util";

import {
  KEY_LENGTH,
  SALT_LENGTH,
  SCRYPT_MAXMEM,
  SCRYPT_N,
  SCRYPT_P,
  SCRYPT_R,
} from "./password.constants.ts";

const scryptAsync = promisify<string, Buffer, number, ScryptOptions, Buffer>(
  scrypt,
);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);

  const hash = (await scryptAsync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  })) as Buffer;

  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64"),
    hash.toString("base64"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  try {
    const parts = stored.split("$");

    if (parts.length !== 6 || parts[0] !== "scrypt") {
      return false;
    }

    const [, n, r, p, saltBase64, hashBase64] = parts;

    const N = Number(n);
    const R = Number(r);
    const P = Number(p);

    if (
      !Number.isSafeInteger(N) ||
      !Number.isSafeInteger(R) ||
      !Number.isSafeInteger(P) ||
      N < 2 ||
      (N & (N - 1)) !== 0 ||
      R < 1 ||
      P < 1
    ) {
      return false;
    }

    const salt = Buffer.from(saltBase64, "base64");
    const expectedHash = Buffer.from(hashBase64, "base64");

    if (salt.length !== SALT_LENGTH || expectedHash.length !== KEY_LENGTH) {
      return false;
    }

    const actualHash = (await scryptAsync(password, salt, expectedHash.length, {
      N,
      r: R,
      p: P,
      maxmem: SCRYPT_MAXMEM,
    })) as Buffer;

    return timingSafeEqual(actualHash, expectedHash);
  } catch {
    return false;
  }
}
