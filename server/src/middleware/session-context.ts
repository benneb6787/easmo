import type { NextFunction, Request, Response } from "express";
import { ApiErrors41 } from "../lib/api-error-codes.js";
import { sendApiError } from "../lib/api-response.js";
import {
  readSessionTokenFromRequest,
  verifySessionToken,
} from "../lib/session-token.js";

/**
 * 세션 쿠키(`easmo_session`)에서 사용자·활성 회사 컨텍스트를 복원한다.
 * 쿼리 `companyId`는 신뢰하지 않으며, 세션 값으로 대체한다 (api-spec §1.2).
 */
export function sessionContext(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = readSessionTokenFromRequest(req);
  if (!token) {
    sendApiError(res, ApiErrors41.authenticationRequired);
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    sendApiError(res, ApiErrors41.sessionInvalid);
    return;
  }

  req.userId = payload.userId;
  req.companyId = payload.companyId;
  req.companyUserId = payload.companyUserId;
  next();
}