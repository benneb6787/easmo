import type { ImportFileKind, ImportJobStatus, Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

export async function findImportJobForCompany(companyId: string, jobId: string) {
  return prisma.customerImportJob.findFirst({
    where: { id: jobId, companyId },
  });
}

export async function listImportColumnsForJob(jobId: string) {
  return prisma.customerImportColumn.findMany({
    where: { jobId },
    orderBy: { columnIndex: "asc" },
    select: { columnIndex: true, header: true },
  });
}

export async function listAllStagingRowsForJob(jobId: string) {
  return prisma.customerImportStagingRow.findMany({
    where: { jobId },
    orderBy: { rowNumber: "asc" },
    select: { rowNumber: true, values: true },
  });
}

export async function createImportJobWithStaging(input: {
  companyId: string;
  createdById: string | null;
  fileName: string;
  storedFileName: string;
  originalFileName: string;
  fileKind: ImportFileKind;
  csvDelimiter: string;
  dataRowCount: number;
  expiresAt: Date;
  columns: Array<{ columnIndex: number; header: string }>;
  stagingRows: Array<{ rowNumber: number; values: Record<string, string> }>;
}) {
  const {
    companyId,
    createdById,
    fileName,
    storedFileName,
    originalFileName,
    fileKind,
    csvDelimiter,
    dataRowCount,
    expiresAt,
    columns,
    stagingRows,
  } = input;

  return prisma.$transaction(async (tx) => {
    const job = await tx.customerImportJob.create({
      data: {
        companyId,
        createdById,
        fileName,
        storedFileName,
        originalFileName,
        fileKind,
        csvDelimiter,
        dataRowCount,
        expiresAt,
        status: "PENDING",
      },
    });

    if (columns.length > 0) {
      await tx.customerImportColumn.createMany({
        data: columns.map((c) => ({
          jobId: job.id,
          columnIndex: c.columnIndex,
          header: c.header,
        })),
      });
    }

    const batchSize = 500;
    for (let i = 0; i < stagingRows.length; i += batchSize) {
      const chunk = stagingRows.slice(i, i + batchSize);
      await tx.customerImportStagingRow.createMany({
        data: chunk.map((row) => ({
          jobId: job.id,
          rowNumber: row.rowNumber,
          values: row.values as Prisma.InputJsonValue,
        })),
      });
    }

    return job;
  });
}

export async function updateImportJobSummary(
  jobId: string,
  summary: Prisma.InputJsonValue,
  extra?: Partial<{
    status: ImportJobStatus;
  }>,
) {
  return prisma.customerImportJob.update({
    where: { id: jobId },
    data: {
      summary,
      ...(extra?.status ? { status: extra.status } : {}),
    },
  });
}

export async function updateImportJobStatus(jobId: string, status: ImportJobStatus) {
  return prisma.customerImportJob.update({
    where: { id: jobId },
    data: { status },
  });
}

export async function replaceImportResultRows(
  jobId: string,
  rows: Array<{ rowNumber: number; outcome: string; message?: string | null }>,
) {
  await prisma.$transaction(async (tx) => {
    await tx.customerImportRow.deleteMany({ where: { jobId } });
    const batchSize = 500;
    for (let i = 0; i < rows.length; i += batchSize) {
      const chunk = rows.slice(i, i + batchSize);
      await tx.customerImportRow.createMany({
        data: chunk.map((r) => ({
          jobId,
          rowNumber: r.rowNumber,
          outcome: r.outcome,
          message: r.message ?? null,
        })),
      });
    }
  });
}

export async function listImportResultRows(
  jobId: string,
  skip: number,
  take: number,
) {
  const [rows, total] = await Promise.all([
    prisma.customerImportRow.findMany({
      where: { jobId },
      orderBy: { rowNumber: "asc" },
      skip,
      take,
      select: {
        rowNumber: true,
        outcome: true,
        message: true,
      },
    }),
    prisma.customerImportRow.count({ where: { jobId } }),
  ]);
  return { rows, total };
}

export async function findExpiredImportJobs(before: Date) {
  return prisma.customerImportJob.findMany({
    where: { expiresAt: { lt: before } },
    select: { id: true, storedFileName: true },
  });
}

export async function deleteImportJobsByIds(jobIds: string[]) {
  if (jobIds.length === 0) {
    return;
  }
  await prisma.customerImportJob.deleteMany({
    where: { id: { in: jobIds } },
  });
}