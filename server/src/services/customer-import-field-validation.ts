import {
  ConsentStatus,
  FieldDataType,
  FieldStorageKind,
  type CompanyCustomerField,
} from "../generated/prisma/client.js";
import { ApiError, ApiErrors40 } from "../lib/api-error-codes.js";
import type { ImportJobSummary } from "./customer-import-summary.js";
import type { CustomerFieldWriteInput } from "./customer-field-write.js";
import { buildCustomerWritePlan } from "./customer-field-write.js";

function resolveCoreColumn(field: CompanyCustomerField): string | null {
  if (field.storageKind !== FieldStorageKind.CORE) {
    return null;
  }
  return field.coreColumn ?? field.fieldKey;
}

function importMessageForApiError(
  field: CompanyCustomerField,
  error: ApiError,
): string {
  const def = error.definition;
  if (def === ApiErrors40.invalidCustomerFieldValue) {
    const column = resolveCoreColumn(field);
    if (column === "email") {
      return `${field.label}: 이메일 형식이 올바르지 않습니다.`;
    }
    if (column === "phone") {
      return `${field.label}: 전화번호 형식이 올바르지 않습니다.`;
    }
    switch (field.dataType) {
      case FieldDataType.NUMBER:
        return `${field.label}: 숫자 형식이 올바르지 않습니다.`;
      case FieldDataType.DATE:
        return `${field.label}: 날짜는 YYYY-MM-DD 형식이어야 합니다.`;
      case FieldDataType.DATETIME:
        return `${field.label}: 날짜·시간 형식이 올바르지 않습니다.`;
      case FieldDataType.BOOLEAN:
        return `${field.label}: true 또는 false만 허용됩니다.`;
      case FieldDataType.ENUM:
        return `${field.label}: 허용되지 않는 값입니다. (등록된 code만 사용)`;
      default:
        return `${field.label}: 값이 올바르지 않습니다.`;
    }
  }
  if (def === ApiErrors40.customerFieldRequired) {
    return `${field.label}: 값이 필요합니다.`;
  }
  return def.message;
}

/** 가져오기 행 검증용 — 필드 단위로 오류 메시지 수집 (API 공통 문구 대신 속성 라벨 포함) */
export function collectImportMappedFieldMessages(
  body: CustomerFieldWriteInput,
  fieldDefs: CompanyCustomerField[],
): string[] {
  const fieldByKey = new Map(fieldDefs.map((f) => [f.fieldKey, f]));
  const messages: string[] = [];

  for (const [fieldKey, raw] of Object.entries(body)) {
    const field = fieldByKey.get(fieldKey);
    if (!field) {
      continue;
    }

    const singleBody: CustomerFieldWriteInput = { [fieldKey]: raw };
    try {
      buildCustomerWritePlan(singleBody, fieldDefs, { mode: "create" });
    } catch (e) {
      if (e instanceof ApiError) {
        messages.push(importMessageForApiError(field, e));
      } else {
        messages.push(`${field.label}: 데이터 형식이 올바르지 않습니다.`);
      }
    }
  }

  return messages;
}

/** 검증 실패 행에서도 식별 컬럼에 매핑된 파일 셀 값 표시 (형식 검증 전 원문) */
export function readImportIdentifierFromStaging(
  values: Record<string, string>,
  columnMappings: ImportJobSummary["columnMappings"],
  identifierFieldKey: string,
): string | null {
  const mappings = columnMappings ?? [];
  const map = mappings.find((m) => m.fieldKey === identifierFieldKey);
  if (!map) {
    return null;
  }
  const raw = values[String(map.columnIndex)] ?? "";
  const trimmed = raw.trim();
  return trimmed === "" ? null : trimmed;
}

/** write body에 들어온 식별 필드 원문 (다른 필드 오류 시에도 표시) */
export function readImportIdentifierFromBody(
  identifierFieldKey: string,
  body: CustomerFieldWriteInput,
): string | null {
  if (!Object.hasOwn(body, identifierFieldKey)) {
    return null;
  }
  const raw = body[identifierFieldKey];
  if (raw === null || raw === undefined) {
    return null;
  }
  const trimmed = raw.trim();
  return trimmed === "" ? null : trimmed;
}

export function readImportIdentifierDisplay(
  values: Record<string, string>,
  columnMappings: ImportJobSummary["columnMappings"],
  identifierFieldKey: string,
  body: CustomerFieldWriteInput | null,
): string | null {
  if (body) {
    const fromBody = readImportIdentifierFromBody(identifierFieldKey, body);
    if (fromBody) {
      return fromBody;
    }
  }
  return readImportIdentifierFromStaging(values, columnMappings, identifierFieldKey);
}