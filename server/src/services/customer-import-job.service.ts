import { ApiError, ApiErrors44 } from "../lib/api-error-codes.js";
import {
  findImportJobForCompany,
  listImportColumnsForJob,
  listImportResultRows,
} from "../repositories/customer-import.repository.js";
import { parseImportJobSummary } from "./customer-import-summary.js";

export async function getImportJob(companyId: string, jobId: string) {
  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  const summary = parseImportJobSummary(job.summary);
  return {
    id: job.id,
    status: job.status,
    fileName: job.fileName,
    originalFileName: job.originalFileName,
    fileKind: job.fileKind,
    dataRowCount: job.dataRowCount,
    expiresAt: job.expiresAt.toISOString(),
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    hasColumnMappings: Boolean(summary.columnMappings?.length),
    duplicateHandling: summary.duplicateHandling ?? null,
    lastPreview: summary.lastPreview ?? null,
    lastExecute: summary.lastExecute ?? null,
    errorReportFileName: summary.errorReportFileName ?? null,
  };
}

export async function getImportJobColumns(companyId: string, jobId: string) {
  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  const columns = await listImportColumnsForJob(jobId);
  return { columns };
}

export async function listImportJobResultRows(
  companyId: string,
  jobId: string,
  pageIndex: number,
  pageSize: number,
) {
  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  const skip = (pageIndex - 1) * pageSize;
  const { rows, total } = await listImportResultRows(jobId, skip, pageSize);
  const hasNextPage = pageIndex * pageSize < total;
  return {
    rows,
    meta: { pageIndex, pageSize, total, hasNextPage },
  };
}