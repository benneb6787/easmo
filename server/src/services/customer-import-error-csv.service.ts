import fs from "node:fs/promises";
import path from "node:path";
import { formatStorageTimestamp } from "../lib/stored-file-name.js";
import { downloadsDir } from "../lib/storage-paths.js";
import type { ImportPreviewError } from "./customer-import-summary.js";

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function writeImportErrorReportCsv(input: {
  userId: string;
  jobId: string;
  errors: ImportPreviewError[];
}): Promise<string> {
  const { userId, jobId, errors } = input;
  const timestamp = formatStorageTimestamp(new Date());
  const fileName = `${userId}_import-errors_${jobId}_${timestamp}.csv`;
  const absolutePath = path.join(downloadsDir, fileName);

  const header = ["rowNumber", "identifier", "messages"];
  const lines = [header.join(",")];
  for (const row of errors) {
    lines.push(
      [
        String(row.rowNumber),
        csvEscape(row.identifier ?? ""),
        csvEscape(row.messages.join("; ")),
      ].join(","),
    );
  }

  await fs.writeFile(absolutePath, `\uFEFF${lines.join("\n")}`, "utf8");
  return fileName;
}