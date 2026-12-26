import { ApiError, ApiErrors40, ApiErrors44 } from "../lib/api-error-codes.js";
import {
  companyExists,
  findActiveCustomerIdsForCompany,
  softDeleteCustomersForCompany,
} from "../repositories/customer.repository.js";

export const MAX_CUSTOMER_DELETE_IDS = 100;

export type CustomerDeleteResult = {
  deletedIds: string[];
  skippedIds: string[];
};

export function parseCustomerDeleteBody(body: unknown): string[] | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const ids = (body as { ids?: unknown }).ids;
  if (!Array.isArray(ids)) {
    return null;
  }
  for (const id of ids) {
    if (typeof id !== "string") {
      return null;
    }
  }
  return ids;
}

export function normalizeCustomerDeleteIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    const trimmed = id.trim();
    if (trimmed === "" || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

export async function deleteCompanyCustomers(
  companyId: string,
  rawIds: string[],
): Promise<CustomerDeleteResult> {
  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const ids = normalizeCustomerDeleteIds(rawIds);
  if (ids.length === 0) {
    throw new ApiError(ApiErrors40.customerDeleteIdsEmpty);
  }
  if (ids.length > MAX_CUSTOMER_DELETE_IDS) {
    throw new ApiError(ApiErrors40.customerDeleteIdsExceedMax);
  }

  const deletable = await findActiveCustomerIdsForCompany(companyId, ids);
  const deletableSet = new Set(deletable);

  await softDeleteCustomersForCompany(companyId, deletable);

  const deletedIds: string[] = [];
  const skippedIds: string[] = [];
  for (const id of ids) {
    if (deletableSet.has(id)) {
      deletedIds.push(id);
    } else {
      skippedIds.push(id);
    }
  }

  return { deletedIds, skippedIds };
}