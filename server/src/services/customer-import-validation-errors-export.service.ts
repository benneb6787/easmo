import { ImportJobStatus } from "../generated/prisma/client.js";
import {
  ApiError,
  ApiErrors44,
  ApiErrors49,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import {
  findImportJobForCompany,
  updateImportJobSummary,
} from "../repositories/customer-import.repository.js";
import { writeImportErrorReportCsv } from "./customer-import-error-csv.service.js";
import { parseImportJobSummary } from "./customer-import-summary.js";
import { runImportJobValidation } from "./customer-import-validation-run.service.js";

export async function exportImportValidationErrors(
  companyId: string,
  userId: string,
  jobId: string,
) {
  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }
  if (job.status !== ImportJobStatus.COMPLETED) {
    throw new ApiError(ApiErrors49.importJobNotCompleted);
  }

  try {
    const { summary, validation } = await runImportJobValidation(
      companyId,
      jobId,
    );

    if (validation.errorCount === 0) {
      return { errorCount: 0, errorReportFileName: null as string | null };
    }

    const errorReportFileName = await writeImportErrorReportCsv({
      userId,
      jobId,
      errors: validation.errors,
    });

    const nextSummary = {
      ...summary,
      errorReportFileName,
    };
    await updateImportJobSummary(jobId, nextSummary);

    return { errorCount: validation.errorCount, errorReportFileName };
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    console.error(e);
    throw new ApiError(ApiErrors50.importValidationErrorsExportFailed);
  }
}