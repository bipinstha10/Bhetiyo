export const SIGNUP_PATH = "/auth/signup";
export const LOGIN_PATH = "/auth/login";
export const LOGOUT_PATH = "/auth/logout";
export const ME_PATH = "/auth/me";

export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export const AUTH_MESSAGE = {
  emailTaken: "Email is already registered",
  invalidCredentials: "Invalid email or password",
  loginRequired: "Please log in",
} as const;
