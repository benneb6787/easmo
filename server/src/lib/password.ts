import bcrypt from "bcrypt";

/** 시드·기존 DB 호환 (`mock-crm-company.seed.ts` 이전 `$mock$seed-only$…` 해시) */
const MOCK_SEED_PREFIX = "$mock$seed-only$";

/** bcrypt cost factor (10–12 권장) */
const BCRYPT_ROUNDS = 12;

const SPECIAL_CHAR_PATTERN = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/;

export type NewPasswordStrength = {
  length: boolean;
  alphabet: boolean;
  number: boolean;
  special: boolean;
};

export function assessNewPasswordStrength(plain: string): NewPasswordStrength {
  return {
    length: plain.length >= 8,
    alphabet: /[a-zA-Z]/.test(plain),
    number: /[0-9]/.test(plain),
    special: SPECIAL_CHAR_PATTERN.test(plain),
  };
}

export function isNewPasswordStrongEnough(plain: string): boolean {
  const s = assessNewPasswordStrength(plain);
  return s.length && s.alphabet && s.number && s.special;
}

function verifyMockSeedPassword(plain: string, passwordHash: string): boolean {
  return passwordHash === `${MOCK_SEED_PREFIX}${plain}`;
}

function isBcryptHash(passwordHash: string): boolean {
  return (
    passwordHash.startsWith("$2a$") ||
    passwordHash.startsWith("$2b$") ||
    passwordHash.startsWith("$2y$")
  );
}

export async function verifyPassword(
  plain: string,
  passwordHash: string,
): Promise<boolean> {
  if (passwordHash.startsWith(MOCK_SEED_PREFIX)) {
    return verifyMockSeedPassword(plain, passwordHash);
  }
  if (isBcryptHash(passwordHash)) {
    return bcrypt.compare(plain, passwordHash);
  }
  return false;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}