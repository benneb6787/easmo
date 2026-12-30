import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import {
  parseAdminPatchCompanyPolicyBody,
  updateCompanyMaxListColumnsByAdmin,
} from "../services/company-policy.service.js";

export async function patchCompanyPolicy(req: Request, res: Response) {
  const companyId = req.params.companyId;
  if (typeof companyId !== "string" || companyId.trim() === "") {
    sendApiError(res, ApiErrors50.internal);
    return;
  }

  try {
    const { maxListColumns } = parseAdminPatchCompanyPolicyBody(req.body);
    const data = await updateCompanyMaxListColumnsByAdmin(
      companyId.trim(),
      maxListColumns,
    );
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.adminCompanyPolicyUpdateFailed);
  }
}