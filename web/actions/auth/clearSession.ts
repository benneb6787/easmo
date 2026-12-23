"use server";

import { deleteSession } from "@/lib/auth/session";
import { shouldClearSessionCookie } from "@/lib/auth/session-auth-errors";

/** 무효·만료 `easmo_session` 제거 (멱등). */
export async function clearSessionCookie(): Promise<void> {
  await deleteSession();
}

/** `GET /auth/me` 등 인증 오류 시 쿠키 삭제가 필요할 때만 제거. */
export async function clearSessionCookieForAuthError(
  errorCode: string,
): Promise<void> {
  if (shouldClearSessionCookie(errorCode)) {
    await deleteSession();
  }
}