import type { Request, Response } from "express";

export const SESSION_COOKIE_NAME = "easmo_session";

/** 기본 24시간. `remember` 시 30일 */
export const SESSION_TTL_MS_DEFAULT = 24 * 60 * 60 * 1000;
export const SESSION_TTL_MS_REMEMBER = 30 * 24 * 60 * 60 * 1000;

function cookieBaseAttributes(): string[] {
  const parts = ["Path=/", "HttpOnly", "SameSite=Lax"];
  if (process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }
  return parts;
}

export function setSessionCookie(
  res: Response,
  token: string,
  maxAgeMs: number,
): void {
  const maxAgeSec = Math.max(0, Math.floor(maxAgeMs / 1000));
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    ...cookieBaseAttributes(),
    `Max-Age=${maxAgeSec}`,
  ];
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    ...cookieBaseAttributes(),
    "Max-Age=0",
  ];
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function readSessionTokenFromRequest(req: Request): string | undefined {
  const header = req.headers.cookie;
  if (!header) {
    return undefined;
  }
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      const raw = trimmed.slice(SESSION_COOKIE_NAME.length + 1);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return undefined;
}