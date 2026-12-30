import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import multer from "multer";
import {
  getFileDownload,
  postFileUpload,
} from "../../../controllers/file.controller.js";
import {
  ApiErrors40,
  ApiErrors50,
} from "../../../lib/api-error-codes.js";
import { sendApiError } from "../../../lib/api-response.js";
import { sessionContext } from "../../../middleware/session-context.js";
import { uploadSingleFile } from "../../../middleware/upload-file.js";

export const filesRouter = Router();

function handleSingleFileUpload(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  uploadSingleFile(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        sendApiError(res, ApiErrors40.fileUploadTooLarge);
        return;
      }
      sendApiError(res, ApiErrors40.fileUploadMissing);
      return;
    }
    if (err) {
      console.error(err);
      sendApiError(res, ApiErrors50.fileUploadFailed);
      return;
    }
    next();
  });
}

filesRouter.post(
  "/upload",
  sessionContext,
  handleSingleFileUpload,
  postFileUpload,
);

filesRouter.get("/download", sessionContext, getFileDownload);