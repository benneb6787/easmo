import {
  COMPANY_MAX_LIST_COLUMNS_MAX,
  COMPANY_MAX_LIST_COLUMNS_MIN,
  DEFAULT_COMPANY_MAX_LIST_COLUMNS,
} from "../constants/company-policy.js";
import { ApiError, ApiErrors40, ApiErrors44 } from "../lib/api-error-codes.js";
import { companyExists } from "../repositories/customer.repository.js";
import {
  findCompanyPolicy,
  upsertCompanyPolicyMaxListColumns,
} from "../repositories/company-policy.repository.js";

export async function getCompanyMaxListColumns(
  companyId: string,
): Promise<number> {
  const policy = await findCompanyPolicy(companyId);
  return policy?.maxListColumns ?? DEFAULT_COMPANY_MAX_LIST_COLUMNS;
}

export type AdminCompanyPolicyDto = {
  maxListColumns: number;
};

export function parseAdminPatchCompanyPolicyBody(
  body: unknown,
): { maxListColumns: number } {
  if (typeof body !== "object" || body === null) {
    throw new ApiError(ApiErrors40.invalidAdminCompanyPolicyBody);
  }

  const raw = (body as { maxListColumns?: unknown }).maxListColumns;
  if (typeof raw !== "number" || !Number.isInteger(raw)) {
    throw new ApiError(ApiErrors40.invalidAdminCompanyPolicyBody);
  }

  if (raw < COMPANY_MAX_LIST_COLUMNS_MIN || raw > COMPANY_MAX_LIST_COLUMNS_MAX) {
    throw new ApiError(ApiErrors40.invalidAdminCompanyPolicyBody);
  }

  return { maxListColumns: raw };
}

export async function updateCompanyMaxListColumnsByAdmin(
  companyId: string,
  maxListColumns: number,
): Promise<AdminCompanyPolicyDto> {
  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const updated = await upsertCompanyPolicyMaxListColumns(
    companyId,
    maxListColumns,
  );
  return { maxListColumns: updated.maxListColumns };
}