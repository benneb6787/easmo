import { DuplicateHandling } from "../generated/prisma/client.js";
import {
  ApiError,
  ApiErrors40,
  ApiErrors44,
  ApiErrors49,
} from "../lib/api-error-codes.js";
import { findCompanyCustomerFields } from "../repositories/company-list-column.repository.js";
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import {
  findImportJobForCompany,
  updateImportJobSummary,
} from "../repositories/customer-import.repository.js";
import type { ImportColumnMapping, ImportJobSummary } from "./customer-import-summary.js";
import { parseImportJobSummary } from "./customer-import-summary.js";

export function parseImportMappingBody(body: unknown): {
  columnMappings: ImportColumnMapping[];
} | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const rawMappings = (body as Record<string, unknown>).columnMappings;
  if (!Array.isArray(rawMappings)) {
    return null;
  }
  const columnMappings: ImportColumnMapping[] = [];
  for (const item of rawMappings) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return null;
    }
    const columnIndex = (item as Record<string, unknown>).columnIndex;
    const fieldKey = (item as Record<string, unknown>).fieldKey;
    if (
      typeof columnIndex !== "number" ||
      !Number.isInteger(columnIndex) ||
      columnIndex < 0 ||
      typeof fieldKey !== "string" ||
      fieldKey.trim() === ""
    ) {
      return null;
    }
    columnMappings.push({ columnIndex, fieldKey: fieldKey.trim() });
  }

  return { columnMappings };
}

function parseDuplicateHandlingValue(raw: unknown): DuplicateHandling | null {
  if (raw === DuplicateHandling.UPDATE || raw === DuplicateHandling.SKIP) {
    return raw;
  }
  if (raw === "UPDATE") {
    return DuplicateHandling.UPDATE;
  }
  if (raw === "SKIP") {
    return DuplicateHandling.SKIP;
  }
  return null;
}

export function parseDuplicateHandlingBody(body: unknown): DuplicateHandling | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const raw = (body as Record<string, unknown>).duplicateHandling;
  return parseDuplicateHandlingValue(raw);
}

/** 쿼리 `duplicateHandling` — 없으면 `null`, 잘못된 값만 `null`(필수 아님)과 구분해 invalid 판별은 controller에서 */
export function parseDuplicateHandlingQuery(
  query: Record<string, unknown>,
): DuplicateHandling | null | "invalid" {
  const raw = query.duplicateHandling;
  if (raw === undefined) {
    return null;
  }
  if (typeof raw !== "string" || raw.trim() === "") {
    return "invalid";
  }
  const parsed = parseDuplicateHandlingValue(raw);
  return parsed ?? "invalid";
}

export async function saveImportJobMapping(
  companyId: string,
  jobId: string,
  body: ReturnType<typeof parseImportMappingBody>,
) {
  if (!body) {
    throw new ApiError(ApiErrors40.invalidImportMappingBody);
  }

  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  if (job.status === "COMPLETED" || job.status === "PROCESSING") {
    throw new ApiError(ApiErrors49.importJobAlreadyExecuted);
  }

  const [fieldDefs, policy] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyPolicy(companyId),
  ]);
  const fieldKeys = new Set(fieldDefs.map((f) => f.fieldKey));
  const usedFieldKeys = new Set<string>();

  for (const map of body.columnMappings) {
    if (!fieldKeys.has(map.fieldKey)) {
      throw new ApiError(ApiErrors40.unknownImportMappingField);
    }
    if (usedFieldKeys.has(map.fieldKey)) {
      throw new ApiError(ApiErrors40.duplicateImportMappingField);
    }
    usedFieldKeys.add(map.fieldKey);
  }

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  if (identifierFieldKey === "" || !usedFieldKeys.has(identifierFieldKey)) {
    throw new ApiError(ApiErrors40.importMappingIdentifierRequired);
  }

  const summary: ImportJobSummary = {
    ...parseImportJobSummary(job.summary),
    columnMappings: body.columnMappings,
  };

  await updateImportJobSummary(jobId, summary as ImportJobSummary);

  return { saved: true, columnMappingCount: body.columnMappings.length };
}