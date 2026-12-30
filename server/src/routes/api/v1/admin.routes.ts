import { Router } from "express";
import { patchCompanyPolicy } from "../../../controllers/admin.controller.js";

export const adminRouter = Router();

/** 목표 권한: `SYSTEM_ADMIN` ([api-spec.md] §9) — 인증 미구현 */
adminRouter.patch("/companies/:companyId/policy", patchCompanyPolicy);