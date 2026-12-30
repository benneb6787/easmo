import type { NextFunction, Request, Response } from "express";
import { Role } from "../generated/prisma/client.js";
import {
  ApiErrors40,
  ApiErrors43,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError } from "../lib/api-response.js";
import { findCompanyUserProfileById } from "../repositories/user-auth.repository.js";

/**
 * `sessionContext` 이후 사용. 활성 `CompanyUser.role`이 `COMPANY_ADMIN`인지 확인한다.
 */
export async function requireCompanyAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const companyUserId = req.companyUserId;
  if (!companyUserId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  try {
    const membership = await findCompanyUserProfileById(companyUserId);
    if (!membership || membership.role !== Role.COMPANY_ADMIN) {
      sendApiError(res, ApiErrors43.companyAdminRequired);
      return;
    }
    next();
  } catch (e) {
    console.error(e);
    sendApiError(res, ApiErrors50.internal);
  }
}