import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import { executeImportJob } from "../services/customer-import-execute.service.js";
import {
  getImportJob,
  getImportJobColumns,
  listImportJobResultRows,
} from "../services/customer-import-job.service.js";
import {
  parseDuplicateHandlingQuery,
  parseImportMappingBody,
  saveImportJobMapping,
} from "../services/customer-import-mapping.service.js";
import { exportImportValidationErrors } from "../services/customer-import-validation-errors-export.service.js";
import {
  createImportJobFromStoredFile,
  parseCreateImportJobBody,
} from "../services/customer-import-parse.service.js";
import {
  previewImportJobRows,
  previewImportJobSummary,
} from "../services/customer-import-preview.service.js";

function parseImportRowsQuery(query: Record<string, unknown>) {
  const pageIndexRaw = query.pageIndex;
  const pageSizeRaw = query.pageSize;
  let pageIndex = 1;
  let pageSize = 20;
  if (typeof pageIndexRaw === "string" && pageIndexRaw.trim() !== "") {
    const n = Number(pageIndexRaw);
    if (Number.isInteger(n) && n >= 1) {
      pageIndex = n;
    }
  }
  if (typeof pageSizeRaw === "string" && pageSizeRaw.trim() !== "") {
    const n = Number(pageSizeRaw);
    if (Number.isInteger(n) && n >= 1 && n <= 100) {
      pageSize = n;
    }
  }
  return { pageIndex, pageSize };
}

export async function postImportJob(req: Request, res: Response) {
  const companyId = req.companyId;
  const userId = req.userId;
  if (!companyId || !userId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const parsed = parseCreateImportJobBody(req.body);
  if (!parsed) {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  try {
    const data = await createImportJobFromStoredFile({
      companyId,
      userId,
      ...parsed,
    });
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.importParseFailed);
  }
}

export async function getImportJobHandler(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  try {
    const data = await getImportJob(companyId, jobId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.internal);
  }
}

export async function getImportJobColumnsHandler(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  try {
    const data = await getImportJobColumns(companyId, jobId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.internal);
  }
}

export async function postImportJobMapping(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportMappingBody);
    return;
  }

  const body = parseImportMappingBody(req.body);

  try {
    const data = await saveImportJobMapping(companyId, jobId, body);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.internal);
  }
}

export async function getImportJobPreviewSummary(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  try {
    const data = await previewImportJobSummary(companyId, jobId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.importPreviewFailed);
  }
}

export async function getImportJobPreviewRows(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  const { pageIndex, pageSize } = parseImportRowsQuery(
    req.query as Record<string, unknown>,
  );

  try {
    const { columns, rows, meta } = await previewImportJobRows(
      companyId,
      jobId,
      pageIndex,
      pageSize,
    );
    sendSuccess(res, { columns, rows }, meta);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.importPreviewFailed);
  }
}

export async function postImportValidationErrorsExport(
  req: Request,
  res: Response,
) {
  const companyId = req.companyId;
  const userId = req.userId;
  if (!companyId || !userId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  try {
    const data = await exportImportValidationErrors(companyId, userId, jobId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.importValidationErrorsExportFailed);
  }
}

export async function postImportJobExecute(req: Request, res: Response) {
  const companyId = req.companyId;
  const userId = req.userId;
  if (!companyId || !userId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportDuplicateHandling);
    return;
  }

  try {
    const data = await executeImportJob(companyId, userId, jobId, req.body);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.importExecuteFailed);
  }
}

export async function getImportJobRows(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }
  const jobId = req.params.jobId;
  if (typeof jobId !== "string") {
    sendApiError(res, ApiErrors40.invalidImportJobBody);
    return;
  }

  const { pageIndex, pageSize } = parseImportRowsQuery(
    req.query as Record<string, unknown>,
  );

  try {
    const { rows, meta } = await listImportJobResultRows(
      companyId,
      jobId,
      pageIndex,
      pageSize,
    );
    sendSuccess(res, { rows }, meta);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.internal);
  }
}