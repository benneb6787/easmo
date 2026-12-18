
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "easmo_session";

type ParsedSessionCookie = {
    token: string;
    maxAgeSec?: number;
}

export function parseEasmoSessionSetCookie(setCookieLine: string): ParsedSessionCookie | null {
    const segments = setCookieLine.split(";").map((s) => s.trim());
    const nameValue = segments[0];
    if (!nameValue?.startsWith(`${SESSION_COOKIE_NAME}=`)) {
        return null;
    }
    const raw = nameValue.slice(SESSION_COOKIE_NAME.length + 1);
    let token: string;
    try {
        token = decodeURIComponent(raw);
    } catch {
        token = raw;
    }
    let maxAgeSec: number | undefined;
    for (const seg of segments.slice(1)) {
        const m = /^Max-Age=(\d+)$/i.exec(seg);
        if (m) {
        maxAgeSec = Number(m[1]);
        }
    }
    return { token, maxAgeSec };
}

export async function createSession(parsed: ParsedSessionCookie) {
    const store = await cookies();
    store.set(SESSION_COOKIE_NAME, parsed.token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: parsed.maxAgeSec ?? 24 * 60 * 60,
        secure: process.env.NODE_ENV === "production",
    });   
}

export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}