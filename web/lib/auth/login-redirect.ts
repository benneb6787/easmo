/** 로그인 페이지에서 `clearSessionCookie` Server Action 실행 트리거 */
export const LOGIN_CLEAR_SESSION_PARAM = "clearSession";

export function loginRedirectPath(clearSessionCookie: boolean): string {
  if (!clearSessionCookie) {
    return "/login";
  }
  return `/login?${LOGIN_CLEAR_SESSION_PARAM}=1`;
}