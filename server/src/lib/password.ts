/** 시드 목업 전용 (`mock-crm-company.seed.ts`). 운영에서는 bcrypt 등으로 교체 예정 */
const MOCK_SEED_PREFIX = "$mock$seed-only$";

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

export function verifyPassword(plain: string, passwordHash: string): boolean {
  if (passwordHash.startsWith(MOCK_SEED_PREFIX)) {
    return passwordHash === `${MOCK_SEED_PREFIX}${plain}`;
  }
  return false;
}

/** `verifyPassword`와 쌍. 시드·개발 환경용; 운영 bcrypt 전환 시 함께 교체 */
export function hashPassword(plain: string): string {
  return `${MOCK_SEED_PREFIX}${plain}`;
}