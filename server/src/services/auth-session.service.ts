import {
  SESSION_TTL_MS_DEFAULT,
  SESSION_TTL_MS_REMEMBER,
} from "../lib/session-token.js";
import {
  generateRawSessionToken,
  hashSessionToken,
} from "../lib/session-token-hash.js";
import { findCompanyUserProfileById } from "../repositories/user-auth.repository.js";
import {
  deleteSessionById,
  deleteSessionByTokenHash,
  deleteSessionsByCompanyUserId,
  deleteSessionsByUserId,
  findSessionByTokenHash,
  insertSession,
} from "../repositories/session.repository.js";

export type ResolvedSessionContext = {
  userId: string;
  companyId: string;
  companyUserId: string;
};

export type CreateLoginSessionInput = {
  userId: string;
  companyId: string;
  companyUserId: string;
  remember: boolean;
};

export type CreateLoginSessionResult = {
  token: string;
  maxAgeMs: number;
};

export async function createLoginSession(
  input: CreateLoginSessionInput,
): Promise<CreateLoginSessionResult> {
  const maxAgeMs = input.remember
    ? SESSION_TTL_MS_REMEMBER
    : SESSION_TTL_MS_DEFAULT;

  const token = generateRawSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + maxAgeMs);

  await insertSession({
    tokenHash,
    userId: input.userId,
    companyId: input.companyId,
    companyUserId: input.companyUserId,
    expiresAt,
  });

  return { token, maxAgeMs };
}

export async function resolveSessionFromRawToken(
  rawToken: string,
): Promise<ResolvedSessionContext | null> {
  if (!rawToken) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const session = await findSessionByTokenHash(tokenHash);
  if (!session) {
    return null;
  }

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await deleteSessionById(session.id);
    return null;
  }

  const membership = await findCompanyUserProfileById(session.companyUserId);
  if (
    !membership ||
    membership.userId !== session.userId ||
    membership.companyId !== session.companyId
  ) {
    await deleteSessionById(session.id);
    return null;
  }

  return {
    userId: session.userId,
    companyId: session.companyId,
    companyUserId: session.companyUserId,
  };
}

export async function revokeSessionByRawToken(rawToken: string): Promise<void> {
  if (!rawToken) {
    return;
  }
  const tokenHash = hashSessionToken(rawToken);
  await deleteSessionByTokenHash(tokenHash);
}

export async function revokeAllSessionsForUser(userId: string): Promise<void> {
  await deleteSessionsByUserId(userId);
}

/** 회사에서 멤버 제거 시 호출 (추후 멤버 삭제 API) */
export async function revokeSessionsForCompanyUser(
  companyUserId: string,
): Promise<void> {
  await deleteSessionsByCompanyUserId(companyUserId);
}