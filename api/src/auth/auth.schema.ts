import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "./auth.constants.ts";

export interface Credentials {
  email: string;
  password: string;
}

export const signupSchema = {
  body: {
    type: "object",
    required: ["email", "password"],
    additionalProperties: false,
    properties: {
      email: { type: "string", format: "email", maxLength: EMAIL_MAX_LENGTH },
      password: {
        type: "string",
        minLength: PASSWORD_MIN_LENGTH,
        maxLength: PASSWORD_MAX_LENGTH,
      },
    },
  },
} as const;

export const loginSchema = {
  body: {
    type: "object",
    required: ["email", "password"],
    additionalProperties: false,
    properties: {
      email: { type: "string", maxLength: EMAIL_MAX_LENGTH },
      password: { type: "string", maxLength: PASSWORD_MAX_LENGTH },
    },
  },
} as const;
