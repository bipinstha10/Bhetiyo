export const HTTP_STATUS = {
  ok: 200,
  created: 201,
  noContent: 204,
  badRequest: 400,
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  unsupportedMediaType: 415,
  unprocessableContent: 422,
  tooManyRequests: 429,
  serviceUnavailable: 503,
  internalServerError: 500,
} as const;

export const HTTP_MESSAGE = {
  internalServerError: "Something went wrong",
} as const;
