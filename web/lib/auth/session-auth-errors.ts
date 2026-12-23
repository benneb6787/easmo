const SESSION_CLEAR_ERROR_CODES = new Set(["41000003", "41000004"]);

export function shouldClearSessionCookie(errorCode: string): boolean {
    return SESSION_CLEAR_ERROR_CODES.has(errorCode);
}