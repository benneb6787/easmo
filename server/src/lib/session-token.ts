import crypto from "node:crypto";
import type { Request, Response } from "express";

export const SESSION_COOKIE_NAME = "easmo_session";

const DEFAULT_SESSION_SECRET = "easmo-dev-session-secret-change-in-production";

function sessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || DEFAULT_SESSION_SECRET;
}

export type SessionPayload = {
  userId: string;
  companyId: string;
  companyUserId: string;
  /** Unix seconds */
  exp: number;
};

export function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  ttlMs: number,
): string {
  const exp = Math.floor(Date.now() / 1000) + Math.floor(ttlMs / 1000);
  const body = JSON.stringify({ ...payload, exp } satisfies SessionPayload);
  const encoded = Buffer.from(body, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", sessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const dot = token.indexOf(".");
  if (dot <= 0) {
    return null;
  }
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac("sha256", sessionSecret())
    .update(encoded)
    .digest("base64url");
  if (sig.length !== expected.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      typeof payload.userId !== "string" ||
      typeof payload.companyId !== "string" ||
      typeof payload.companyUserId !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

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

/** 기본 24시간. `remember` 시 30일 */
export const SESSION_TTL_MS_DEFAULT = 24 * 60 * 60 * 1000;
export const SESSION_TTL_MS_REMEMBER = 30 * 24 * 60 * 60 * 1000;