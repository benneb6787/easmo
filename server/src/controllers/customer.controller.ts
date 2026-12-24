import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors44,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import { getCompanyCustomerDetail } from "../services/customer-detail.service.js";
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

  const listQuery = parseCustomerListQuery(
    req.query as Record<string, unknown>,
  );

  try {
    const result = await listCompanyCustomers({
      companyId,
      ...listQuery,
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

export async function getCustomer(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const customerId = req.params.id;
  if (typeof customerId !== "string") {
    sendApiError(res, ApiErrors44.customerNotFound);
    return;
  }

  try {
    const data = await getCompanyCustomerDetail(companyId, customerId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.customerDetailFailed);
  }
}