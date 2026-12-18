import { Router } from "express";
import { listCustomers } from "../../../controllers/customer.controller.js";
import { sessionContext } from "../../../middleware/session-context.js";

export const customersRouter = Router();

customersRouter.get("/", sessionContext, listCustomers);