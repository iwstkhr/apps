import { APP_ERROR_CODES, type AppErrorCode } from '@tsudou/shared/api';

/** The API's error codes plus NETWORK, for requests that never got a response. */
export type ApiErrorCode = AppErrorCode | 'NETWORK';

const KNOWN_CODES: ReadonlySet<string> = new Set(APP_ERROR_CODES);

const FALLBACK_MESSAGE = '通信に失敗しました。時間をおいて再度お試しください';

export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/**
 * Convert an error response body (parsed JSON) into ApiError.
 * Always returns ApiError, even for unexpected shapes (such as errors from Cloudflare itself).
 */
export function parseApiError(body: unknown): ApiError {
  const error =
    typeof body === 'object' && body !== null && 'error' in body
      ? (body as { error: unknown }).error
      : null;
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? String(error.message).trim()
      : '';

  if (KNOWN_CODES.has(code) && message) {
    return new ApiError(code as AppErrorCode, message);
  }
  return new ApiError('INTERNAL', message || FALLBACK_MESSAGE);
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return '予期しないエラーが発生しました';
}
