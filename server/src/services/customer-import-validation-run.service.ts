import { ApiError, ApiErrors40, ApiErrors44 } from "../lib/api-error-codes.js";
import { findCompanyCustomerFields } from "../repositories/company-list-column.repository.js";
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import {
  findImportJobForCompany,
  listAllStagingRowsForJob,
} from "../repositories/customer-import.repository.js";
import {
  parseImportJobSummary,
  type ImportJobSummary,
} from "./customer-import-summary.js";
import {
  validateImportStagingRows,
  type ImportValidationResult,
} from "./customer-import-validate.service.js";

export async function runImportJobValidation(
  companyId: string,
  jobId: string,
): Promise<{
  summary: ImportJobSummary;
  validation: ImportValidationResult;
}> {
  const job = await findImportJobForCompany(companyId, jobId);
  if (!job) {
    throw new ApiError(ApiErrors44.importJobNotFound);
  }

  const summary = parseImportJobSummary(job.summary);
  if (!summary.columnMappings?.length) {
    throw new ApiError(ApiErrors40.importMappingNotSaved);
  }

  const [fieldDefs, policy, stagingRows] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyPolicy(companyId),
    listAllStagingRowsForJob(jobId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  if (identifierFieldKey === "") {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const validation = await validateImportStagingRows({
    companyId,
    identifierFieldKey,
    fieldDefs,
    summary,
    stagingRows,
  });

  return { summary, validation };
}