import type { ApiResult } from "@/lib/api/result";
import { shouldClearSessionCookie } from "@/lib/auth/session-auth-errors";
export function isSessionAuthError(errorCode: string): boolean {
  return shouldClearSessionCookie(errorCode);
}
export function isSessionAuthApiResult<T>(result: Extract<ApiResult<T>, { ok: false }>): boolean {
  return !result.ok && isSessionAuthError(result.errorCode);
}