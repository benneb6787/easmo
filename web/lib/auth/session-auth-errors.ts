/** `GET /auth/me` 등에서 쿠키를 지워야 하는 서버 인증 오류 코드 */
const SESSION_CLEAR_ERROR_CODES = new Set([
  "41000003",
  "41000004",
]);

export function shouldClearSessionCookie(errorCode: string): boolean {
  return SESSION_CLEAR_ERROR_CODES.has(errorCode);
}