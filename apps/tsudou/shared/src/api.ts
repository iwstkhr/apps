/**
 * The HTTP API contract shared by the server (backend/src/app.ts) and the frontend (frontend/src/lib/api.ts).
 *
 * This is also bundled for the browser, so Node-only APIs cannot be used (the same constraint as limits.ts).
 */

/** All API routes live under this path. The UI is served by the same Worker, so it is kept apart from the SPA paths. */
export const API_PREFIX = '/api';

/** Tokens are sent in dedicated headers, not in the path or query (so they stay out of access logs). */
export const MANAGE_TOKEN_HEADER = 'x-manage-token'; // leak-guard:ignore header name
export const EDIT_TOKEN_HEADER = 'x-edit-token'; // leak-guard:ignore header name

/** Error codes in the `{ error: { code, message } }` returned by the API. */
export const APP_ERROR_CODES = [
  'VALIDATION',
  'FORBIDDEN',
  'NOT_FOUND',
  'CLOSED',
  'DUPLICATE_NAME',
  'RATE_LIMITED',
  'INTERNAL',
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];
