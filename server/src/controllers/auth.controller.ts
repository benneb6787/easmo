import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors41,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import {
  clearSessionCookie,
  readSessionTokenFromRequest,
  setSessionCookie,
} from "../lib/session-token.js";
import { revokeSessionByRawToken } from "../services/auth-session.service.js";
import { getAuthMe } from "../services/auth-me.service.js";
import {
  changePasswordForUser,
  parseChangePasswordBody,
} from "../services/auth-change-password.service.js";
import {
  loginWithCredentials,
  parseLoginBody,
  toLoginResponseDto,
} from "../services/auth-login.service.js";

export async function postLogin(req: Request, res: Response) {
  try {
    const input = parseLoginBody(req.body);
    const { token, maxAgeMs } = await loginWithCredentials(input);
    setSessionCookie(res, token, maxAgeMs);
    sendSuccess(res, toLoginResponseDto(maxAgeMs));
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.authLoginFailed);
  }
}

export async function postLogout(req: Request, res: Response) {
  const token = readSessionTokenFromRequest(req);
  if (token) {
    try {
      await revokeSessionByRawToken(token);
    } catch (e) {
      console.error(e);
    }
  }
  clearSessionCookie(res);
  sendSuccess(res, { ok: true });
}

export async function patchPassword(req: Request, res: Response) {
  const userId = req.userId;
  if (!userId) {
    sendApiError(res, ApiErrors41.authenticationRequired);
    return;
  }

  try {
    const input = parseChangePasswordBody(req.body);
    const data = await changePasswordForUser(userId, input);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.authChangePasswordFailed);
  }
}

export async function getMe(req: Request, res: Response) {
  const companyUserId = req.companyUserId;
  if (!companyUserId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  try {
    const data = await getAuthMe(companyUserId);
    sendSuccess(res, data);
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.authMeFailed);
  }
}