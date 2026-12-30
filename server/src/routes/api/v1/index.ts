import { Router } from "express";
import { adminRouter } from "./admin.routes.js";
import { authRouter } from "./auth.routes.js";
import { companyRouter } from "./company.routes.js";
import { customersRouter } from "./customers.routes.js";
import { filesRouter } from "./files.routes.js";

export const apiV1Router = Router();

apiV1Router.use("/admin", adminRouter);
apiV1Router.use("/auth", authRouter);
apiV1Router.use("/company", companyRouter);
apiV1Router.use("/customers", customersRouter);
apiV1Router.use("/files", filesRouter);