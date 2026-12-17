import { ApiError, ApiErrors40, ApiErrors44 } from "../lib/api-error-codes.js";
import {
  isCustomerListFixedFieldKey,
} from "../constants/customer-list-columns.js";
import { companyExists } from "../repositories/customer.repository.js";
import {
  findCompanyCustomerFields,
  findCompanyListColumns,
  replaceCompanyListColumns,
} from "../repositories/company-list-column.repository.js";
import { getCompanyMaxListColumns } from "./company-policy.service.js";

type FieldOption = { code: string; label: string };

export type CompanyListColumnFieldDto = {
  fieldKey: string;
  label: string;
  dataType: string;
  storageKind: string;
  segmentable: boolean;
  /** 목록 헤더에 사용 중이면 0부터의 순서, 미사용이면 `null` */
  listSortOrder: number | null;
  options: FieldOption[] | null;
};

export type GetCompanyListColumnsResult = {
  /** 선택 컬럼(`CompanyListColumn`) 최대 개수. 고정 `id` 제외. 읽기 전용(시스템 관리자만 변경) */
  maxListColumns: number;
  fields: CompanyListColumnFieldDto[];
};

function parseFieldOptions(raw: unknown): FieldOption[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const out: FieldOption[] = [];
  for (const item of raw) {
    if (
      typeof item === "object" &&
      item !== null &&
      typeof (item as FieldOption).code === "string" &&
      typeof (item as FieldOption).label === "string"
    ) {
      out.push({
        code: (item as FieldOption).code,
        label: (item as FieldOption).label,
      });
    }
  }
  return out.length > 0 ? out : null;
}

export async function getCompanyListColumns(
  companyId: string,
): Promise<GetCompanyListColumnsResult> {
  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const [fieldDefs, listColumns, maxListColumns] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyListColumns(companyId),
    getCompanyMaxListColumns(companyId),
  ]);

  const sortOrderByFieldKey = new Map(
    listColumns.map((col) => [col.fieldKey, col.sortOrder]),
  );

  const fields: CompanyListColumnFieldDto[] = fieldDefs.map((def) => ({
    fieldKey: def.fieldKey,
    label: def.label,
    dataType: def.dataType,
    storageKind: def.storageKind,
    segmentable: def.segmentable,
    listSortOrder: sortOrderByFieldKey.get(def.fieldKey) ?? null,
    options: parseFieldOptions(def.options),
  }));

  fields.sort((a, b) => {
    const aOrder = a.listSortOrder;
    const bOrder = b.listSortOrder;
    if (aOrder !== null && bOrder !== null) {
      return aOrder - bOrder;
    }
    if (aOrder !== null) {
      return -1;
    }
    if (bOrder !== null) {
      return 1;
    }
    return a.label.localeCompare(b.label, "ko");
  });

  return {
    maxListColumns,
    fields,
  };
}

export function parseUpdateListColumnsBody(
  body: unknown,
): { fieldKeys: string[] } {
  if (typeof body !== "object" || body === null) {
    throw new ApiError(ApiErrors40.invalidListColumnsBody);
  }

  const rawKeys = (body as { fieldKeys?: unknown }).fieldKeys;
  if (!Array.isArray(rawKeys)) {
    throw new ApiError(ApiErrors40.invalidListColumnsBody);
  }

  const fieldKeys: string[] = [];
  for (const item of rawKeys) {
    if (typeof item !== "string" || item.trim() === "") {
      throw new ApiError(ApiErrors40.invalidListColumnsBody);
    }
    fieldKeys.push(item.trim());
  }

  return { fieldKeys };
}

export async function updateCompanyListColumns(
  companyId: string,
  fieldKeys: string[],
): Promise<GetCompanyListColumnsResult> {
  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  for (const key of fieldKeys) {
    if (isCustomerListFixedFieldKey(key)) {
      throw new ApiError(ApiErrors40.listColumnFixedFieldNotAllowed);
    }
  }

  const seen = new Set<string>();
  for (const key of fieldKeys) {
    if (seen.has(key)) {
      throw new ApiError(ApiErrors40.duplicateListColumnField);
    }
    seen.add(key);
  }

  const defs = await findCompanyCustomerFields(companyId);
  const definedKeys = new Set(defs.map((d) => d.fieldKey));

  for (const key of fieldKeys) {
    if (!definedKeys.has(key)) {
      throw new ApiError(ApiErrors40.unknownListColumnField);
    }
  }

  const maxListColumns = await getCompanyMaxListColumns(companyId);
  if (fieldKeys.length > maxListColumns) {
    throw new ApiError(ApiErrors40.listColumnsExceedMax);
  }

  await replaceCompanyListColumns(companyId, fieldKeys);
  return getCompanyListColumns(companyId);
}