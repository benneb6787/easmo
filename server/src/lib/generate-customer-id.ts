import { randomBytes } from "node:crypto";

/** 신규 `Customer.id` — 15자리 숫자(선행 0 없음) */
export function generateOpaqueNumericCustomerId(): string {
  const mod = 900_000_000_000_000n;
  const base = 100_000_000_000_000n;
  return ((randomBytes(8).readBigUInt64BE() % mod) + base).toString();
}