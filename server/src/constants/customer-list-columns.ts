import { FieldDataType } from "../generated/prisma/client.js";

/** `CompanyListColumn`에 넣지 않으며 API·PUT 본문에서도 제외 */
export const CUSTOMER_LIST_FIXED_FIELD_KEYS = ["id"] as const;

export type CustomerListFixedFieldKey =
  (typeof CUSTOMER_LIST_FIXED_FIELD_KEYS)[number];

export function isCustomerListFixedFieldKey(
  fieldKey: string,
): fieldKey is CustomerListFixedFieldKey {
  return (CUSTOMER_LIST_FIXED_FIELD_KEYS as readonly string[]).includes(fieldKey);
}
