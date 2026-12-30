import type { NextFunction, Request, Response } from "express";
import { ApiErrors41 } from "../lib/api-error-codes.js";
import { sendApiError } from "../lib/api-response.js";
import { readSessionTokenFromRequest } from "../lib/session-token.js";
import { resolveSessionFromRawToken } from "../services/auth-session.service.js";

/**
 * 세션 쿠키(`easmo_session`)에서 DB `Session` 행으로 사용자·활성 회사 컨텍스트를 복원한다.
 * 쿼리 `companyId`는 신뢰하지 않으며, 세션 값으로 대체한다 (api-spec §1.2).
 */
export async function sessionContext(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = readSessionTokenFromRequest(req);
  if (!token) {
    sendApiError(res, ApiErrors41.authenticationRequired);
    return;
  }

  try {
    const context = await resolveSessionFromRawToken(token);
    if (!context) {
      sendApiError(res, ApiErrors41.sessionInvalid);
      return;
    }

    req.userId = context.userId;
    req.companyId = context.companyId;
    req.companyUserId = context.companyUserId;
    next();
  } catch (e) {
    console.error(e);
    sendApiError(res, ApiErrors41.sessionInvalid);
  }
}