import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import {
  getCompanyListColumns,
  parseUpdateListColumnsBody,
  updateCompanyListColumns,
} from "../services/company-list-column.service.js";

export async function getListColumns(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  try {
    const data = await getCompanyListColumns(companyId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.companyListColumnsFailed);
  }
}

export async function putListColumns(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  try {
    const { fieldKeys } = parseUpdateListColumnsBody(req.body);
    const data = await updateCompanyListColumns(companyId, fieldKeys);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.companyListColumnsUpdateFailed);
  }
}