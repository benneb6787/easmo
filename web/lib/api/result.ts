/**
 * web 클라이언트 API 호출 결과 (docs/04-development/web-api-client.md)
 */
export type ApiResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; errorCode: string; errorMessage: string };

/** 서버 `error.code`가 없을 때 쓰는 클라이언트 측 코드 */
export const ClientErrorCode = {
  HTTP: "CLIENT_HTTP",
  NETWORK: "CLIENT_NETWORK",
  INVALID_RESPONSE: "CLIENT_INVALID_RESPONSE",
} as const;

export function apiOk<TData>(data: TData): ApiResult<TData> {
  return { ok: true, data };
}

export function apiFail(
  errorCode: string,
  errorMessage: string,
): ApiResult<never> {
  return { ok: false, errorCode, errorMessage };
}