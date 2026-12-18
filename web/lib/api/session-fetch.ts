"use server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

/** Next 서버에서 Express API로 세션 쿠키를 전달할 때 사용 */
export async function buildSessionRequestInit(
  init?: RequestInit,
): Promise<RequestInit> {
  const store = await cookies();
  const session = store.get(SESSION_COOKIE_NAME);
  const headers = new Headers(init?.headers);
  if (session?.value) {
    headers.set(
      "Cookie",
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(session.value)}`,
    );
  }
  return {
    ...init,
    headers,
    cache: "no-store",
  };
}