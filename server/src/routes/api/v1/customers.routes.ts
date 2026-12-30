import { Router } from "express";
import {
  createCustomer,
  deleteCustomers,
  getCustomer,
  listCustomers,
  patchCustomer,
} from "../../../controllers/customer.controller.js";
import { requireCompanyAdmin } from "../../../middleware/require-company-admin.js";
import { sessionContext } from "../../../middleware/session-context.js";
import { customerImportRouter } from "./customer-import.routes.js";

export const customersRouter = Router();

customersRouter.use("/import", customerImportRouter);

customersRouter.get("/", sessionContext, listCustomers);
customersRouter.post("/", sessionContext, requireCompanyAdmin, createCustomer);
customersRouter.delete(
  "/",
  sessionContext,
  requireCompanyAdmin,
  deleteCustomers,
);
customersRouter.get("/:id", sessionContext, getCustomer);
customersRouter.patch(
  "/:id",
  sessionContext,
  requireCompanyAdmin,
  patchCustomer,
);