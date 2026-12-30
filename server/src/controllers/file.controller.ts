import fs from "node:fs/promises";
import type { Request, Response } from "express";
import {
  ApiError,
  ApiErrors40,
  ApiErrors50,
} from "../lib/api-error-codes.js";
import { sendApiError, sendSuccess } from "../lib/api-response.js";
import {
  assertDownloadFileReadable,
  resolveFileDownloadTarget,
} from "../services/file-download.service.js";
import { resolveUploadOriginalFileName } from "../lib/upload-original-filename.js";

export async function postFileUpload(req: Request, res: Response) {
  const userId = req.userId;
  if (!userId) {
    sendApiError(res, ApiErrors40.missingCompanyContextOnRequest);
    return;
  }

  const file = req.file;
  if (!file) {
    sendApiError(res, ApiErrors40.fileUploadMissing);
    return;
  }

  const originalFileName = resolveUploadOriginalFileName(
    req,
    file.originalname,
  );

  sendSuccess(res, {
    storedFileName: file.filename,
    originalFileName,
  });
}

export async function getFileDownload(req: Request, res: Response) {
  try {
    const target = resolveFileDownloadTarget(
      req.query as Record<string, unknown>,
    );
    await assertDownloadFileReadable(target);

    res.download(target.absolutePath, target.clientFileName, (err) => {
      if (err) {
        console.error(err);
        if (!res.headersSent) {
          sendApiError(res, ApiErrors50.fileDownloadFailed);
        }
        return;
      }

      if (target.deleteAfterDownload) {
        void fs.unlink(target.absolutePath).catch((unlinkErr) => {
          console.error(unlinkErr);
        });
      }
    });
  } catch (e) {
    if (e instanceof ApiError) {
      sendApiError(res, e.definition);
      return;
    }
    console.error(e);
    sendApiError(res, ApiErrors50.fileDownloadFailed);
  }
}