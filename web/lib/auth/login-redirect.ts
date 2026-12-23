export const LOGIN_CLEAR_SESSION_PARAM = "clearSession";

export function loginRedirectPath(clearSessionCookie: boolean): string {
    if (!clearSessionCookie) {
        return "/login";
    }
    return `/login?${LOGIN_CLEAR_SESSION_PARAM}=1`;
}