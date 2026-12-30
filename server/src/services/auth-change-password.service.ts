import {
  ApiError,
  ApiErrors40,
  ApiErrors41,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import {
  hashPassword,
  isNewPasswordStrongEnough,
  verifyPassword,
} from "../lib/password.js";
import {
  findUserPasswordHashById,
  updateUserPasswordHash,
} from "../repositories/user-auth.repository.js";
import { revokeAllSessionsForUser } from "./auth-session.service.js";

const PASSWORD_MAX_LENGTH = 64;

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

function parsePasswordField(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const value = record[key];
  if (typeof value !== "string") {
    return null;
  }
  return value;
}

export function parseChangePasswordBody(body: unknown): ChangePasswordInput {
  if (typeof body !== "object" || body === null) {
    throw new ApiError(ApiErrors40.invalidChangePasswordBody);
  }
  const record = body as Record<string, unknown>;
  const currentPassword = parsePasswordField(record, "currentPassword");
  const newPassword = parsePasswordField(record, "newPassword");
  const confirmPassword = parsePasswordField(record, "confirmPassword");

  if (
    currentPassword === null ||
    newPassword === null ||
    confirmPassword === null
  ) {
    throw new ApiError(ApiErrors40.invalidChangePasswordBody);
  }

  if (
    !currentPassword ||
    !newPassword ||
    !confirmPassword ||
    currentPassword.length > PASSWORD_MAX_LENGTH ||
    newPassword.length > PASSWORD_MAX_LENGTH ||
    confirmPassword.length > PASSWORD_MAX_LENGTH
  ) {
    throw new ApiError(ApiErrors40.invalidChangePasswordBody);
  }

  return { currentPassword, newPassword, confirmPassword };
}

export async function changePasswordForUser(
  userId: string,
  input: ChangePasswordInput,
): Promise<{ ok: true }> {
  if (input.newPassword !== input.confirmPassword) {
    throw new ApiError(ApiErrors40.confirmPasswordMismatch);
  }

  if (!isNewPasswordStrongEnough(input.newPassword)) {
    throw new ApiError(ApiErrors40.newPasswordPolicyNotMet);
  }

  if (input.currentPassword === input.newPassword) {
    throw new ApiError(ApiErrors40.newPasswordSameAsCurrent);
  }

  let user;
  try {
    user = await findUserPasswordHashById(userId);
  } catch (e) {
    console.error(e);
    throw new ApiError(ApiErrors50.authChangePasswordFailed);
  }

  if (!user) {
    throw new ApiError(ApiErrors41.sessionInvalid);
  }

  if (!(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new ApiError(ApiErrors41.currentPasswordIncorrect);
  }

  const passwordHash = await hashPassword(input.newPassword);

  try {
    await updateUserPasswordHash(userId, passwordHash);
    await revokeAllSessionsForUser(userId);
  } catch (e) {
    console.error(e);
    throw new ApiError(ApiErrors50.authChangePasswordFailed);
  }

  return { ok: true };
}