import {
  ConsentStatus,
  FieldDataType,
  FieldStorageKind,
  type CompanyCustomerField,
} from "../generated/prisma/client.js";
import type { ImportJobSummary } from "./customer-import-summary.js";
import type { CustomerFieldWriteInput } from "./customer-field-write.js";

type FieldOption = { code: string; label: string };

function parseFieldOptions(raw: unknown): FieldOption[] {
  if (!Array.isArray(raw)) {
    return [];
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
  return out;
}

function isEmptyCell(raw: string): boolean {
  return raw.trim() === "";
}

function resolveEnumCode(field: CompanyCustomerField, fileValue: string): string | null {
  const trimmed = fileValue.trim();
  const options = parseFieldOptions(field.options);
  const byCode = options.find((o) => o.code === trimmed);
  if (byCode) {
    return byCode.code;
  }
  return null;
}

function resolveConsentCode(fileValue: string): ConsentStatus | null {
  const trimmed = fileValue.trim();
  if (trimmed === ConsentStatus.OPT_IN || trimmed === ConsentStatus.OPT_OUT) {
    return trimmed;
  }
  return null;
}

export function buildWriteInputFromStagingRow(input: {
  values: Record<string, string>;
  columnMappings: ImportJobSummary["columnMappings"];
  fieldDefs: CompanyCustomerField[];
}): { ok: true; body: CustomerFieldWriteInput } | { ok: false; messages: string[] } {
  const { values, columnMappings, fieldDefs } = input;
  const mappings = columnMappings ?? [];
  const fieldByKey = new Map(fieldDefs.map((f) => [f.fieldKey, f]));
  const body: CustomerFieldWriteInput = {};
  const messages: string[] = [];

  for (const map of mappings) {
    const field = fieldByKey.get(map.fieldKey);
    if (!field) {
      messages.push(`정의되지 않은 fieldKey: ${map.fieldKey}`);
      continue;
    }
    const rawCell = values[String(map.columnIndex)] ?? "";
    if (isEmptyCell(rawCell)) {
      body[field.fieldKey] = null;
      continue;
    }

    if (field.storageKind === FieldStorageKind.CONSENT) {
      const status = resolveConsentCode(rawCell);
      if (!status) {
        messages.push(`${field.label}: 수신 동의 값이 올바르지 않습니다.`);
        continue;
      }
      body[field.fieldKey] = status;
      continue;
    }

    if (field.dataType === FieldDataType.ENUM) {
      const code = resolveEnumCode(field, rawCell);
      if (!code) {
        messages.push(`${field.label}: 허용되지 않는 값입니다.`);
        continue;
      }
      body[field.fieldKey] = code;
      continue;
    }

    body[field.fieldKey] = rawCell.trim();
  }

  if (messages.length > 0) {
    return { ok: false, messages };
  }
  return { ok: true, body };
}

/** 가져오기 실행 시 빈 셀은 body에서 제외 (기존 값 유지) */
export function bodyForImportPatch(body: CustomerFieldWriteInput): CustomerFieldWriteInput {
  const out: CustomerFieldWriteInput = {};
  for (const [key, value] of Object.entries(body)) {
    if (value !== null && value.trim() !== "") {
      out[key] = value;
    }
  }
  return out;
}