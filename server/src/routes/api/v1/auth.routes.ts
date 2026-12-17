import { Router } from "express";
import {
  getMe,
  patchPassword,
  postLogin,
  postLogout,
} from "../../../controllers/auth.controller.js";
import { sessionContext } from "../../../middleware/session-context.js";

export const authRouter = Router();

authRouter.post("/login", postLogin);
authRouter.post("/logout", postLogout);
authRouter.get("/me", sessionContext, getMe);
authRouter.patch("/password", sessionContext, patchPassword);