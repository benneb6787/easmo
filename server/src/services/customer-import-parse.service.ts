import fs from "node:fs/promises";
import path from "node:path";
import { parse as parseCsv } from "csv-parse/sync";
import * as XLSX from "xlsx";
import { ImportFileKind } from "../generated/prisma/client.js";
import { ApiError, ApiErrors40, ApiErrors44, ApiErrors50 } from "../lib/api-error-codes.js";
import { uploadsDir } from "../lib/storage-paths.js";
import { createImportJobWithStaging } from "../repositories/customer-import.repository.js";

export const IMPORT_MAX_DATA_ROWS = 10_000;
const IMPORT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export type ParsedImportSheet = {
  headers: string[];
  dataRows: string[][];
};

function assertStoredFileOwnedByUser(storedFileName: string, userId: string) {
  const base = path.basename(storedFileName);
  if (base !== storedFileName) {
    throw new ApiError(ApiErrors40.importStoredFileInvalid);
  }
  const prefix = `${userId}_`;
  if (!base.startsWith(prefix)) {
    throw new ApiError(ApiErrors40.importStoredFileAccessDenied);
  }
}

function detectFileKind(storedFileName: string): ImportFileKind {
  const ext = path.extname(storedFileName).toLowerCase();
  if (ext === ".csv") {
    return ImportFileKind.CSV;
  }
  if (ext === ".xlsx") {
    return ImportFileKind.XLSX;
  }
  throw new ApiError(ApiErrors40.importFileTypeUnsupported);
}

function rowIsEmpty(cells: string[]): boolean {
  return cells.every((c) => c.trim() === "");
}

/**
 * UI 입력을 csv-parse `delimiter`로 변환.
 * `csv-parse`는 여러 글자 구분자도 지원한다. 빈 값만 `,`로 둔다.
 * 탭 등은 키보드로 넣기 어려워 `\t` / `tab` 별칭만 풀어준다.
 */
export function normalizeCsvDelimiterInput(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return ",";
  }
  if (trimmed === "\\t" || trimmed.toLowerCase() === "tab") {
    return "\t";
  }
  if (trimmed === "\\n") {
    return "\n";
  }
  return trimmed;
}

function parseCsvRecords(content: string, delimiter: string): string[][] {
  return parseCsv(content, {
    delimiter,
    relax_column_count: true,
    skip_empty_lines: true,
    bom: true,
  }) as string[][];
}

function normalizeMatrix(rows: string[][]): ParsedImportSheet {
  if (rows.length === 0) {
    throw new ApiError(ApiErrors40.importFileEmpty);
  }
  const headerRow = rows[0]!.map((c) => String(c ?? "").trim());
  if (headerRow.length === 0 || headerRow.every((h) => h === "")) {
    throw new ApiError(ApiErrors40.importFileHeaderMissing);
  }

  const colCount = headerRow.length;
  const dataRows: string[][] = [];
  for (let i = 1; i < rows.length; i++) {
    const raw = rows[i] ?? [];
    const cells = Array.from({ length: colCount }, (_, j) =>
      String(raw[j] ?? "").trim(),
    );
    if (rowIsEmpty(cells)) {
      continue;
    }
    dataRows.push(cells);
  }

  if (dataRows.length === 0) {
    throw new ApiError(ApiErrors40.importFileNoDataRows);
  }
  if (dataRows.length > IMPORT_MAX_DATA_ROWS) {
    throw new ApiError(ApiErrors40.importRowCountExceeded);
  }

  return { headers: headerRow, dataRows };
}

async function readCsvFile(
  absolutePath: string,
  delimiter: string,
): Promise<ParsedImportSheet> {
  const content = await fs.readFile(absolutePath, "utf8");
  let records: string[][];
  try {
    records = parseCsvRecords(content, delimiter);
  } catch {
    throw new ApiError(ApiErrors40.importFileParseFailed);
  }
  return normalizeMatrix(records.map((r) => r.map((c) => String(c ?? ""))));
}

async function readXlsxFile(absolutePath: string): Promise<ParsedImportSheet> {
  const buffer = await fs.readFile(absolutePath);
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: "buffer" });
  } catch {
    throw new ApiError(ApiErrors40.importFileParseFailed);
  }
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new ApiError(ApiErrors40.importFileEmpty);
  }
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new ApiError(ApiErrors40.importFileEmpty);
  }
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: false,
  }) as string[][];
  return normalizeMatrix(matrix.map((r) => r.map((c) => String(c ?? ""))));
}

export function parseCreateImportJobBody(body: unknown): {
  storedFileName: string;
  originalFileName: string;
  csvDelimiter: string;
} | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const storedRaw = (body as Record<string, unknown>).storedFileName;
  if (typeof storedRaw !== "string" || storedRaw.trim() === "") {
    return null;
  }
  const storedFileName = storedRaw.trim();
  const originalRaw = (body as Record<string, unknown>).originalFileName;
  const originalFileName =
    typeof originalRaw === "string" && originalRaw.trim() !== ""
      ? originalRaw.trim()
      : path.basename(storedFileName);
  const delimRaw = (body as Record<string, unknown>).csvDelimiter;
  const csvDelimiter = normalizeCsvDelimiterInput(
    typeof delimRaw === "string" && delimRaw.length > 0 ? delimRaw : ",",
  );
  return { storedFileName, originalFileName, csvDelimiter };
}

export async function createImportJobFromStoredFile(input: {
  companyId: string;
  userId: string;
  storedFileName: string;
  originalFileName: string;
  csvDelimiter: string;
}) {
  const { companyId, userId, storedFileName, originalFileName, csvDelimiter } =
    input;

  assertStoredFileOwnedByUser(storedFileName, userId);
  const fileKind = detectFileKind(storedFileName);
  const absolutePath = path.join(uploadsDir, storedFileName);

  try {
    await fs.access(absolutePath);
  } catch {
    throw new ApiError(ApiErrors44.uploadedFileNotFound);
  }

  let parsed: ParsedImportSheet;
  try {
    parsed =
      fileKind === ImportFileKind.CSV
        ? await readCsvFile(absolutePath, csvDelimiter)
        : await readXlsxFile(absolutePath);
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    throw new ApiError(ApiErrors50.importParseFailed);
  }

  const columns = parsed.headers.map((header, columnIndex) => ({
    columnIndex,
    header,
  }));

  const stagingRows = parsed.dataRows.map((cells, index) => {
    const values: Record<string, string> = {};
    for (let col = 0; col < cells.length; col++) {
      values[String(col)] = cells[col] ?? "";
    }
    return { rowNumber: index + 1, values };
  });

  const expiresAt = new Date(Date.now() + IMPORT_RETENTION_MS);

  try {
    const job = await createImportJobWithStaging({
      companyId,
      createdById: userId,
      fileName: originalFileName,
      storedFileName,
      originalFileName,
      fileKind,
      csvDelimiter,
      dataRowCount: stagingRows.length,
      expiresAt,
      columns,
      stagingRows,
    });
    return {
      jobId: job.id,
      status: job.status,
      fileName: job.fileName,
      dataRowCount: job.dataRowCount,
      columnCount: columns.length,
      expiresAt: job.expiresAt.toISOString(),
    };
  } catch (e) {
    console.error(e);
    throw new ApiError(ApiErrors50.importParseFailed);
  }
}