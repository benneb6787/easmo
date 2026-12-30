"use server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function buildSessionRequestInit(init?: RequestInit): Promise<RequestInit> {
    const store = await cookies();
    const session = store.get(SESSION_COOKIE_NAME);
    const headers = new Headers(init?.headers);
    if (session?.value) {
        headers.set(
            "Cookie",
            `${SESSION_COOKIE_NAME}=${encodeURIComponent(session.value)}`,
        );
    }
    return { ...init, headers, cache: "no-store" };
}