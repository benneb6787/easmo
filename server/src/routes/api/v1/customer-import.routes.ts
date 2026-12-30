import { Router } from "express";
import {
  getImportJobColumnsHandler,
  getImportJobHandler,
  getImportJobRows,
  postImportJob,
  postImportJobExecute,
  postImportJobMapping,
  getImportJobPreviewRows,
  getImportJobPreviewSummary,
  postImportValidationErrorsExport,
} from "../../../controllers/customer-import.controller.js";
import { requireCompanyAdmin } from "../../../middleware/require-company-admin.js";
import { sessionContext } from "../../../middleware/session-context.js";

export const customerImportRouter = Router();

customerImportRouter.post(
  "/jobs",
  sessionContext,
  requireCompanyAdmin,
  postImportJob,
);
customerImportRouter.get(
  "/jobs/:jobId",
  sessionContext,
  requireCompanyAdmin,
  getImportJobHandler,
);
customerImportRouter.get(
  "/jobs/:jobId/columns",
  sessionContext,
  requireCompanyAdmin,
  getImportJobColumnsHandler,
);
customerImportRouter.post(
  "/jobs/:jobId/mapping",
  sessionContext,
  requireCompanyAdmin,
  postImportJobMapping,
);
customerImportRouter.get(
  "/jobs/:jobId/preview/summary",
  sessionContext,
  requireCompanyAdmin,
  getImportJobPreviewSummary,
);
customerImportRouter.get(
  "/jobs/:jobId/preview/rows",
  sessionContext,
  requireCompanyAdmin,
  getImportJobPreviewRows,
);
customerImportRouter.post(
  "/jobs/:jobId/validation-errors/export",
  sessionContext,
  requireCompanyAdmin,
  postImportValidationErrorsExport,
);
customerImportRouter.post(
  "/jobs/:jobId/execute",
  sessionContext,
  requireCompanyAdmin,
  postImportJobExecute,
);
customerImportRouter.get(
  "/jobs/:jobId/rows",
  sessionContext,
  requireCompanyAdmin,
  getImportJobRows,
);