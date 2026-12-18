import {
  ApiError,
  ApiErrors41,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { findCompanyUserProfileById } from "../repositories/user-auth.repository.js";
import { toAuthMeDto, type AuthMeDto } from "./auth-session.dto.js";

export async function getAuthMe(companyUserId: string): Promise<AuthMeDto> {
  try {
    const membership = await findCompanyUserProfileById(companyUserId);
    if (!membership) {
      throw new ApiError(ApiErrors41.sessionInvalid);
    }
    return toAuthMeDto(membership);
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    console.error(e);
    throw new ApiError(ApiErrors50.authMeFailed);
  }
}