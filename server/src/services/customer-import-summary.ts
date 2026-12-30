import type { DuplicateHandling } from "../generated/prisma/client.js";

export type ImportColumnMapping = {
  columnIndex: number;
  fieldKey: string;
};

export type ImportPreviewError = {
  rowNumber: number;
  identifier: string | null;
  messages: string[];
};

export type ImportJobSummary = {
  columnMappings?: ImportColumnMapping[];
  duplicateHandling?: DuplicateHandling;
  lastPreview?: {
    total: number;
    newCount: number;
    duplicateCount: number;
    errorCount: number;
    validatedAt: string;
    errors: ImportPreviewError[];
  };
  errorReportFileName?: string;
  lastExecute?: {
    createdCount: number;
    updatedCount: number;
    skippedCount: number;
    failedCount: number;
    executedAt: string;
  };
};

export function parseImportJobSummary(raw: unknown): ImportJobSummary {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return {};
  }
  return raw as ImportJobSummary;
}