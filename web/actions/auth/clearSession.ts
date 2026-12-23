"use server";

import { deleteSession } from "@/lib/auth/session";
import { shouldClearSessionCookie } from "@/lib/auth/session-auth-errors";

export async function clearSessionCookie(): Promise<void> {
    await deleteSession();
}

export async function clearSessionCookieForAuthError(errorCode: string): Promise<void> {
    if (shouldClearSessionCookie(errorCode)) {
        await deleteSession();
    }
}