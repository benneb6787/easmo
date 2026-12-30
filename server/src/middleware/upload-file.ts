import fs from "node:fs";
import multer from "multer";
import { buildStoredUploadFileName } from "../lib/stored-file-name.js";
import { resolveUploadOriginalFileName } from "../lib/upload-original-filename.js";
import { downloadsDir, uploadsDir } from "../lib/storage-paths.js";

fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(downloadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = req.userId;
    if (!userId) {
      cb(new Error("userId required for upload filename"), "");
      return;
    }
    try {
      const originalFileName = resolveUploadOriginalFileName(
        req,
        file.originalname,
      );
      cb(null, buildStoredUploadFileName(userId, originalFileName));
    } catch (e) {
      cb(e instanceof Error ? e : new Error(String(e)), "");
    }
  },
});

export const uploadSingleFile = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  /** busboy 기본 `latin1`이면 UTF-8 파일명이 깨짐 */
  defParamCharset: "utf8",
}).single("file");