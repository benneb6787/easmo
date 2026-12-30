import {
  FieldStorageKind,
  type CompanyCustomerField,
} from "../generated/prisma/client.js";
import { ApiError } from "../lib/api-error-codes.js";
import {
  buildCustomerWritePlan,
  readIdentifierRaw,
  type CustomerFieldWriteInput,
} from "./customer-field-write.js";
import {
  buildWriteInputFromStagingRow,
  bodyForImportPatch,
} from "./customer-import-value-transform.js";
import type {
  ImportJobSummary,
  ImportPreviewError,
} from "./customer-import-summary.js";
import { loadCustomerIdentifierIndex } from "../repositories/customer.repository.js";
import {
  collectImportMappedFieldMessages,
  readImportIdentifierDisplay,
} from "./customer-import-field-validation.js";

export type RowValidationOutcome =
  | { kind: "error"; rowNumber: number; identifier: string | null; messages: string[] }
  | {
      kind: "new" | "duplicate";
      rowNumber: number;
      identifier: string;
      body: CustomerFieldWriteInput;
      existingCustomerId?: string;
    };

export type ImportValidationResult = {
  total: number;
  newCount: number;
  duplicateCount: number;
  errorCount: number;
  errors: ImportPreviewError[];
  outcomes: RowValidationOutcome[];
};

function identifierLookupKey(
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  identifier: string,
): string {
  const field = fieldDefs.find((f) => f.fieldKey === identifierFieldKey);
  if (field?.storageKind === FieldStorageKind.CORE) {
    const column = field.coreColumn ?? field.fieldKey;
    if (column === "email") {
      return identifier.trim().toLowerCase();
    }
  }
  return identifier.trim();
}

function validateRowPlan(
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  body: CustomerFieldWriteInput,
): { ok: true; identifier: string } | { ok: false; messages: string[] } {
  const fieldMessages = collectImportMappedFieldMessages(body, fieldDefs);
  if (fieldMessages.length > 0) {
    return { ok: false, messages: fieldMessages };
  }

  try {
    const plan = buildCustomerWritePlan(body, fieldDefs, { mode: "create" });
    if (!plan.core.name || plan.core.name.trim() === "") {
      return { ok: false, messages: ["고객명이 필요합니다."] };
    }
    const identifier = readIdentifierRaw(
      identifierFieldKey,
      fieldDefs,
      body,
      plan.core,
      plan.attributes,
    );
    if (!identifier || identifier.trim() === "") {
      return { ok: false, messages: ["식별값이 없습니다."] };
    }
    return { ok: true, identifier: identifier.trim() };
  } catch (e) {
    if (e instanceof ApiError) {
      return { ok: false, messages: [e.definition.message] };
    }
    return { ok: false, messages: ["데이터 형식이 올바르지 않습니다."] };
  }
}

export async function validateImportStagingRows(input: {
  companyId: string;
  identifierFieldKey: string;
  fieldDefs: CompanyCustomerField[];
  summary: ImportJobSummary;
  stagingRows: Array<{ rowNumber: number; values: unknown }>;
}): Promise<ImportValidationResult> {
  const { companyId, identifierFieldKey, fieldDefs, summary, stagingRows } =
    input;

  if (!summary.columnMappings || summary.columnMappings.length === 0) {
    return {
      total: stagingRows.length,
      newCount: 0,
      duplicateCount: 0,
      errorCount: stagingRows.length,
      errors: stagingRows.map((r) => ({
        rowNumber: r.rowNumber,
        identifier: null,
        messages: ["컬럼 매핑이 저장되지 않았습니다."],
      })),
      outcomes: [],
    };
  }

  const identifierIndex = await loadCustomerIdentifierIndex(
    companyId,
    identifierFieldKey,
    fieldDefs,
  );

  const preliminary: Array<
    | { rowNumber: number; error: ImportPreviewError }
    | { rowNumber: number; identifier: string; body: CustomerFieldWriteInput }
  > = [];

  for (const row of stagingRows) {
    const values =
      typeof row.values === "object" &&
      row.values !== null &&
      !Array.isArray(row.values)
        ? (row.values as Record<string, string>)
        : {};

    const built = buildWriteInputFromStagingRow({
      values,
      columnMappings: summary.columnMappings,
      fieldDefs,
    });
    if (!built.ok) {
      preliminary.push({
        rowNumber: row.rowNumber,
        error: {
          rowNumber: row.rowNumber,
          identifier: readImportIdentifierDisplay(
            values,
            summary.columnMappings,
            identifierFieldKey,
            null,
          ),
          messages: built.messages,
        },
      });
      continue;
    }

    const checked = validateRowPlan(
      identifierFieldKey,
      fieldDefs,
      built.body,
    );
    if (!checked.ok) {
      preliminary.push({
        rowNumber: row.rowNumber,
        error: {
          rowNumber: row.rowNumber,
          identifier: readImportIdentifierDisplay(
            values,
            summary.columnMappings,
            identifierFieldKey,
            built.body,
          ),
          messages: checked.messages,
        },
      });
      continue;
    }

    preliminary.push({
      rowNumber: row.rowNumber,
      identifier: checked.identifier,
      body: built.body,
    });
  }

  const identifierToRows = new Map<string, number[]>();
  for (const item of preliminary) {
    if ("error" in item) {
      continue;
    }
    const list = identifierToRows.get(item.identifier) ?? [];
    list.push(item.rowNumber);
    identifierToRows.set(item.identifier, list);
  }

  const internalDuplicateRows = new Set<number>();
  for (const rowNumbers of identifierToRows.values()) {
    if (rowNumbers.length > 1) {
      for (const n of rowNumbers) {
        internalDuplicateRows.add(n);
      }
    }
  }

  const errors: ImportPreviewError[] = [];
  const outcomes: RowValidationOutcome[] = [];
  let newCount = 0;
  let duplicateCount = 0;

  for (const item of preliminary) {
    if ("error" in item) {
      errors.push(item.error);
      outcomes.push({
        kind: "error",
        rowNumber: item.rowNumber,
        identifier: item.error.identifier,
        messages: item.error.messages,
      });
      continue;
    }

    if (internalDuplicateRows.has(item.rowNumber)) {
      const dupError: ImportPreviewError = {
        rowNumber: item.rowNumber,
        identifier: item.identifier,
        messages: ["파일 내 동일 식별값이 여러 행에 존재합니다."],
      };
      errors.push(dupError);
      outcomes.push({
        kind: "error",
        rowNumber: item.rowNumber,
        identifier: item.identifier,
        messages: dupError.messages,
      });
      continue;
    }

    const lookupKey = identifierLookupKey(
      identifierFieldKey,
      fieldDefs,
      item.identifier,
    );
    const existingCustomerId = identifierIndex.get(lookupKey);
    if (existingCustomerId) {
      duplicateCount++;
      outcomes.push({
        kind: "duplicate",
        rowNumber: item.rowNumber,
        identifier: item.identifier,
        body: item.body,
        existingCustomerId,
      });
    } else {
      newCount++;
      outcomes.push({
        kind: "new",
        rowNumber: item.rowNumber,
        identifier: item.identifier,
        body: item.body,
      });
    }
  }

  const errorCount = errors.length;
  return {
    total: stagingRows.length,
    newCount,
    duplicateCount,
    errorCount,
    errors,
    outcomes,
  };
}

export function patchBodyFromOutcome(
  outcome: Extract<RowValidationOutcome, { kind: "new" | "duplicate" }>,
): CustomerFieldWriteInput {
  return bodyForImportPatch(outcome.body);
}