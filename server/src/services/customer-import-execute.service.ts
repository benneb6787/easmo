import { DuplicateHandling, ImportJobStatus } from "../generated/prisma/client.js";
import {
  ApiError,
  ApiErrors40,
  ApiErrors44,
  ApiErrors49,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { findCompanyCustomerFields } from "../repositories/company-list-column.repository.js";
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import {
  findImportJobForCompany,
  listAllStagingRowsForJob,
  replaceImportResultRows,
  updateImportJobStatus,
  updateImportJobSummary,
} from "../repositories/customer-import.repository.js";
import { createCompanyCustomer, patchCompanyCustomer } from "./customer-mutation.service.js";
import { parseDuplicateHandlingBody } from "./customer-import-mapping.service.js";
import {
  parseImportJobSummary,
  type ImportJobSummary,
} from "./customer-import-summary.js";
import {
  patchBodyFromOutcome,
  validateImportStagingRows,
} from "./customer-import-validate.service.js";

export async function executeImportJob(
  companyId: string,
  _userId: string,
  jobId: string,
  body: unknown,
) {
  const duplicateHandling = parseDuplicateHandlingBody(body);
  if (!duplicateHandling) {
    throw new ApiError(ApiErrors40.invalidImportDuplicateHandling);
  }

  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  if (job.status === "COMPLETED") {
    throw new ApiError(ApiErrors49.importJobAlreadyExecuted);
  }
  if (job.status === "PROCESSING") {
    throw new ApiError(ApiErrors49.importJobAlreadyExecuted);
  }

  const summary = parseImportJobSummary(job.summary);
  if (!summary.columnMappings?.length) {
    throw new ApiError(ApiErrors40.importMappingNotSaved);
  }

  await updateImportJobStatus(jobId, ImportJobStatus.PROCESSING);

  const [fieldDefs, policy, stagingRows] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyPolicy(companyId),
    listAllStagingRowsForJob(jobId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  if (identifierFieldKey === "") {
    await updateImportJobStatus(jobId, ImportJobStatus.FAILED);
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  const resultRows: Array<{
    rowNumber: number;
    outcome: string;
    message?: string | null;
  }> = [];

  try {
    const validation = await validateImportStagingRows({
      companyId,
      identifierFieldKey,
      fieldDefs,
      summary,
      stagingRows,
    });

    for (const outcome of validation.outcomes) {
      if (outcome.kind === "error") {
        failedCount++;
        resultRows.push({
          rowNumber: outcome.rowNumber,
          outcome: "error",
          message: outcome.messages.join("; "),
        });
        continue;
      }

      if (
        outcome.kind === "duplicate" &&
        duplicateHandling === DuplicateHandling.SKIP
      ) {
        skippedCount++;
        resultRows.push({
          rowNumber: outcome.rowNumber,
          outcome: "skipped",
          message: "기존 고객 정보 유지",
        });
        continue;
      }

      const patchBody = patchBodyFromOutcome(outcome);

      try {
        if (outcome.kind === "new") {
          await createCompanyCustomer(companyId, patchBody);
          createdCount++;
          resultRows.push({
            rowNumber: outcome.rowNumber,
            outcome: "created",
            message: null,
          });
        } else if (outcome.existingCustomerId) {
          await patchCompanyCustomer(
            companyId,
            outcome.existingCustomerId,
            patchBody,
          );
          updatedCount++;
          resultRows.push({
            rowNumber: outcome.rowNumber,
            outcome: "updated",
            message: null,
          });
        }
      } catch (e) {
        failedCount++;
        const message =
          e instanceof ApiError ? e.definition.message : "저장에 실패했습니다.";
        resultRows.push({
          rowNumber: outcome.rowNumber,
          outcome: "failed",
          message,
        });
      }
    }

    const nextSummary: ImportJobSummary = {
      ...summary,
      duplicateHandling,
      lastExecute: {
        createdCount,
        updatedCount,
        skippedCount,
        failedCount,
        executedAt: new Date().toISOString(),
      },
    };

    await replaceImportResultRows(jobId, resultRows);
    await updateImportJobSummary(jobId, nextSummary, {
      status: ImportJobStatus.COMPLETED,
    });

    return {
      createdCount,
      updatedCount,
      skippedCount,
      failedCount,
    };
  } catch (e) {
    await updateImportJobStatus(jobId, ImportJobStatus.FAILED);
    if (e instanceof ApiError) {
      throw e;
    }
    console.error(e);
    throw new ApiError(ApiErrors50.importExecuteFailed);
  }
}