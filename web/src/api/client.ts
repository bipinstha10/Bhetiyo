import { TEXT } from "../text.ts";
import { HTTP_STATUS } from "./http.constants.ts";

export const API_PREFIX = "/api";

// The API writes these messages for people. Others, such as 400 and 500, are not.
const READABLE_STATUSES: readonly number[] = [
  401, 403, 404, 409, 415, 422, 429, 503,
];

export class ApiError extends Error {
  // Missing when the API could not be reached.
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

async function readMessage(response: Response): Promise<string> {
  if (!READABLE_STATUSES.includes(response.status)) {
    return TEXT.somethingWrong;
  }

  try {
    const { message } = (await response.json()) as { message?: unknown };

    return typeof message === "string" ? message : TEXT.somethingWrong;
  } catch {
    return TEXT.somethingWrong;
  }
}

export async function request<Result>(
  path: string,
  options?: RequestInit,
): Promise<Result> {
  let response: Response;

  try {
    response = await fetch(`${API_PREFIX}${path}`, options);
  } catch (error) {
    if (options?.signal?.aborted) {
      throw error;
    }

    throw new ApiError(TEXT.somethingWrong);
  }

  if (!response.ok) {
    throw new ApiError(await readMessage(response), response.status);
  }

  if (response.status === HTTP_STATUS.noContent) {
    return undefined as Result;
  }

  return (await response.json()) as Result;
}

export function toMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : TEXT.somethingWrong;
}
