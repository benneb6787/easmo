import { Router } from "express";
import {
  getListColumns,
  putListColumns,
} from "../../../controllers/company.controller.js";
import { requireCompanyAdmin } from "../../../middleware/require-company-admin.js";
import { sessionContext } from "../../../middleware/session-context.js";

export const companyRouter = Router();

companyRouter.get("/list-columns", sessionContext, getListColumns);
companyRouter.put("/list-columns", sessionContext, requireCompanyAdmin, putListColumns);