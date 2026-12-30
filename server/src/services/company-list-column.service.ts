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
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import { getCompanyMaxListColumns } from "./company-policy.service.js";

type FieldOption = { code: string; label: string };

export type CompanyListColumnFieldDto = {
  fieldKey: string;
  label: string;
  dataType: string;
  storageKind: string;
  segmentable: boolean;
  /**
   * 목록 헤더 표시 순서. `null`이면 미사용.
   * `CompanyPolicy.customerIdentifierField`는 DB `CompanyListColumn`에 없어도 항상 `0`.
   * 선택 컬럼은 식별자 다음이므로 DB `sortOrder + 1`.
   */
  listSortOrder: number | null;
  /** `true` = `customerIdentifierField` — 컬럼 설정에서 해제·순서 변경 불가 */
  isFixed: boolean;
  options: FieldOption[] | null;
};

export type GetCompanyListColumnsResult = {
  /** 선택 컬럼(`CompanyListColumn`) 최대 개수. 식별자 고정 열 제외. 읽기 전용(시스템 관리자만 변경) */
  maxListColumns: number;
  /**
   * 현재 목록에 노출 중인 선택 컬럼 개수 (`CompanyListColumn` 건수).
   * `customerIdentifierField` 등 `isFixed` 열은 포함하지 않음.
   */
  selectedListColumnCount: number;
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

  const [fieldDefs, listColumns, maxListColumns, policy] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyListColumns(companyId),
    getCompanyMaxListColumns(companyId),
    findCompanyPolicy(companyId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  const sortOrderByFieldKey = new Map(
    listColumns
      .filter((col) => col.fieldKey !== identifierFieldKey)
      .map((col) => [col.fieldKey, col.sortOrder]),
  );

  const fields: CompanyListColumnFieldDto[] = fieldDefs.map((def) => {
    const isFixed =
      identifierFieldKey !== "" && def.fieldKey === identifierFieldKey;
    const storedOrder = sortOrderByFieldKey.get(def.fieldKey);
    let listSortOrder: number | null;
    if (isFixed) {
      listSortOrder = 0;
    } else if (storedOrder !== undefined) {
      listSortOrder = storedOrder + 1;
    } else {
      listSortOrder = null;
    }

    return {
      fieldKey: def.fieldKey,
      label: def.label,
      dataType: def.dataType,
      storageKind: def.storageKind,
      segmentable: def.segmentable,
      listSortOrder,
      isFixed,
      options: parseFieldOptions(def.options),
    };
  });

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

  const selectedListColumnCount = fields.filter(
    (field) => field.listSortOrder !== null && !field.isFixed,
  ).length;

  return {
    maxListColumns,
    selectedListColumnCount,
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

  const policy = await findCompanyPolicy(companyId);
  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";

  for (const key of fieldKeys) {
    if (isCustomerListFixedFieldKey(key)) {
      throw new ApiError(ApiErrors40.listColumnFixedFieldNotAllowed);
    }
    if (identifierFieldKey !== "" && key === identifierFieldKey) {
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