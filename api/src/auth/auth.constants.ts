export const SIGNUP_PATH = "/auth/signup";
export const LOGIN_PATH = "/auth/login";

export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export const AUTH_MESSAGE = {
  emailTaken: "Email is already registered",
  invalidCredentials: "Invalid email or password",
} as const;
