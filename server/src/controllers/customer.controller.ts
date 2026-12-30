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
import { parseCustomerWriteBody } from "../services/customer-field-write.js";
import {
  createCompanyCustomer,
  patchCompanyCustomer,
} from "../services/customer-mutation.service.js";
import {
  deleteCompanyCustomers,
  parseCustomerDeleteBody,
} from "../services/customer-delete.service.js";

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

export async function createCustomer(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const body = parseCustomerWriteBody(req.body);
  if (body === null) {
    sendApiError(res, ApiErrors40.invalidCustomerBody);
    return;
  }

  try {
    const data = await createCompanyCustomer(companyId, body);
    sendSuccess(res, data, undefined, 201);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.customerCreateFailed);
  }
}

export async function patchCustomer(req: Request, res: Response) {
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

  const body = parseCustomerWriteBody(req.body);
  if (body === null) {
    sendApiError(res, ApiErrors40.invalidCustomerBody);
    return;
  }

  try {
    const data = await patchCompanyCustomer(companyId, customerId, body);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.customerUpdateFailed);
  }
}

export async function deleteCustomers(req: Request, res: Response) {
  const companyId = req.companyId;
  if (!companyId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const ids = parseCustomerDeleteBody(req.body);
  if (ids === null) {
    sendApiError(res, ApiErrors40.invalidCustomerDeleteBody);
    return;
  }

  try {
    const data = await deleteCompanyCustomers(companyId, ids);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.customerDeleteFailed);
  }
}