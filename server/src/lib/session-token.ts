import type { Request, Response } from "express";

export const SESSION_COOKIE_NAME = "easmo_session";

const FALLBACK_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const FALLBACK_SESSION_REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function readSessionTtlMs(envKey: string, fallbackMs: number): number {
  const raw = process.env[envKey];
  if (raw === undefined || raw.trim() === "") {
    return fallbackMs;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
    throw new Error(
      `Invalid ${envKey}: expected positive integer milliseconds, got ${JSON.stringify(raw)}`,
    );
  }
  return parsed;
}

/** `SESSION_TTL_MS` (기본 24시간). `remember` 시 `SESSION_REMEMBER_TTL_MS` (기본 30일) */
export const SESSION_TTL_MS_DEFAULT = readSessionTtlMs(
  "SESSION_TTL_MS",
  FALLBACK_SESSION_TTL_MS,
);
export const SESSION_TTL_MS_REMEMBER = readSessionTtlMs(
  "SESSION_REMEMBER_TTL_MS",
  FALLBACK_SESSION_REMEMBER_TTL_MS,
);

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