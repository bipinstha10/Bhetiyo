import { request } from "./client.ts";

export interface User {
  id: string;
  email: string;
}

export interface Credentials {
  email: string;
  password: string;
}

function sendCredentials(
  path: string,
  { email, password }: Credentials,
): Promise<User> {
  return request<User>(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function logIn(credentials: Credentials): Promise<User> {
  return sendCredentials("/auth/login", credentials);
}

// Signing up does not start a session, so log in straight after.
export async function signUp(credentials: Credentials): Promise<User> {
  await sendCredentials("/auth/signup", credentials);

  return logIn(credentials);
}

export function getCurrentUser(signal: AbortSignal): Promise<User> {
  return request<User>("/auth/me", { signal });
}

export function logOut(): Promise<void> {
  return request<void>("/auth/logout", { method: "POST" });
}
