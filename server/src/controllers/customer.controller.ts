import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import {
  listCompanyCustomers,
  parseCustomerListQuery,
} from "../services/customer-list.service.js";

export async function listCustomers(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const { pageIndex, pageSize, search, status } = parseCustomerListQuery(
    req.query as Record<string, unknown>,
  );

  try {
    const result = await listCompanyCustomers({
      companyId,
      pageIndex,
      pageSize,
      ...(search !== undefined ? { search } : {}),
      ...(status !== undefined ? { status } : {}),
    });

    const { columns, rows, meta } = result;
    sendSuccess(res, { columns, rows }, meta);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.customerListFailed);
  }
}