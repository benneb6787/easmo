import {
  ApiError,
  ApiErrors40,
  ApiErrors41,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { verifyPassword } from "../lib/password.js";
import {
  SESSION_TTL_MS_DEFAULT,
  SESSION_TTL_MS_REMEMBER,
  signSessionToken,
} from "../lib/session-token.js";
import { findUserWithMembershipsByEmail } from "../repositories/user-auth.repository.js";

export type LoginInput = {
  email: string;
  password: string;
  remember?: boolean;
};

export type LoginSuccess = {
  token: string;
  maxAgeMs: number;
};

export type LoginResponseDto = {
  ok: true;
  session: {
    cookieName: "easmo_session";
    maxAgeSec: number;
  };
};

export function parseLoginBody(body: unknown): LoginInput {
  if (typeof body !== "object" || body === null) {
    throw new ApiError(ApiErrors40.invalidLoginBody);
  }
  const record = body as Record<string, unknown>;
  const emailRaw = record.email ?? record.userid;
  const password = record.password;

  if (typeof emailRaw !== "string" || typeof password !== "string") {
    throw new ApiError(ApiErrors40.invalidLoginBody);
  }
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) {
    throw new ApiError(ApiErrors40.invalidLoginBody);
  }

  const remember = record.remember === true;

  return { email, password, remember };
}

export async function loginWithCredentials(
  input: LoginInput,
): Promise<LoginSuccess> {
  let user;
  try {
    user = await findUserWithMembershipsByEmail(input.email);
  } catch (e) {
    console.error(e);
    throw new ApiError(ApiErrors50.authLoginFailed);
  }

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new ApiError(ApiErrors41.invalidCredentials);
  }

  const active = user.companies[0];
  if (!active) {
    throw new ApiError(ApiErrors41.noCompanyMembership);
  }

  const maxAgeMs = input.remember
    ? SESSION_TTL_MS_REMEMBER
    : SESSION_TTL_MS_DEFAULT;

  const token = signSessionToken(
    {
      userId: user.id,
      companyId: active.companyId,
      companyUserId: active.id,
    },
    maxAgeMs,
  );

  return { token, maxAgeMs };
}

export function toLoginResponseDto(
  maxAgeMs: number,
): LoginResponseDto {
  return {
    ok: true,
    session: {
      cookieName: "easmo_session",
      maxAgeSec: Math.floor(maxAgeMs / 1000),
    },
  };
}