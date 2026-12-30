import { FieldDataType } from "../generated/prisma/client.js";
import { ApiError, ApiErrors50 } from "../lib/api-error-codes.js";
import { runImportJobValidation } from "./customer-import-validation-run.service.js";
import type { RowValidationOutcome } from "./customer-import-validate.service.js";

export type ImportPreviewListColumn = {
  fieldKey: string;
  label: string;
  dataType: FieldDataType;
  fixed: boolean;
  sortable: boolean;
  filterable: boolean;
};

export type ImportPreviewListRow = {
  id: string;
  rowIndex: string;
  identifier: string;
  outcome: string;
  errorMessage: string;
};

const IMPORT_PREVIEW_LIST_COLUMNS: ImportPreviewListColumn[] = [
  {
    fieldKey: "rowIndex",
    label: "행",
    dataType: FieldDataType.TEXT,
    fixed: true,
    sortable: false,
    filterable: false,
  },
  {
    fieldKey: "identifier",
    label: "식별값",
    dataType: FieldDataType.TEXT,
    fixed: false,
    sortable: false,
    filterable: false,
  },
  {
    fieldKey: "outcome",
    label: "처리 결과",
    dataType: FieldDataType.TEXT,
    fixed: false,
    sortable: false,
    filterable: false,
  },
  {
    fieldKey: "errorMessage",
    label: "오류 내용",
    dataType: FieldDataType.TEXT,
    fixed: false,
    sortable: false,
    filterable: false,
  },
];

function outcomeLabel(kind: RowValidationOutcome["kind"]): string {
  switch (kind) {
    case "new":
      return "신규";
    case "duplicate":
      return "중복";
    case "error":
      return "오류";
  }
}

function outcomeErrorMessage(outcome: RowValidationOutcome): string {
  if (outcome.kind === "error") {
    return outcome.messages.join(", ");
  }
  if (outcome.kind === "duplicate") {
    return "기존 고객 존재";
  }
  return "-";
}

function mapOutcomeToRow(outcome: RowValidationOutcome): ImportPreviewListRow {
  const identifier =
    outcome.kind === "error"
      ? (outcome.identifier?.trim() ? outcome.identifier : "-")
      : outcome.identifier;
  return {
    id: String(outcome.rowNumber),
    rowIndex: String(outcome.rowNumber),
    identifier,
    outcome: outcomeLabel(outcome.kind),
    errorMessage: outcomeErrorMessage(outcome),
  };
}

export async function previewImportJobSummary(
  companyId: string,
  jobId: string,
) {
  try {
    const { validation } = await runImportJobValidation(companyId, jobId);

    return {
      total: validation.total,
      newCount: validation.newCount,
      duplicateCount: validation.duplicateCount,
      errorCount: validation.errorCount,
    };
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    console.error(e);
    throw new ApiError(ApiErrors50.importPreviewFailed);
  }
}

export async function previewImportJobRows(
  companyId: string,
  jobId: string,
  pageIndex: number,
  pageSize: number,
) {
  try {
    const { validation } = await runImportJobValidation(companyId, jobId);
    const total = validation.outcomes.length;
    const skip = (pageIndex - 1) * pageSize;
    const pageOutcomes = validation.outcomes.slice(skip, skip + pageSize);
    const hasNextPage = pageIndex * pageSize < total;

    return {
      columns: IMPORT_PREVIEW_LIST_COLUMNS,
      rows: pageOutcomes.map(mapOutcomeToRow),
      meta: { pageIndex, pageSize, total, hasNextPage },
    };
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    console.error(e);
    throw new ApiError(ApiErrors50.importPreviewFailed);
  }
}