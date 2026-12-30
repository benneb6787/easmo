import path from "node:path";
import type { Request } from "express";

const MAX_ORIGINAL_FILE_NAME_LEN = 255;

/**
 * multipart `originalFileName` 텍스트 필드(UTF-8)가 있으면 우선 사용한다.
 * Next BFF가 파일을 재전송할 때 Content-Disposition filename 인코딩 이슈를 피하기 위함.
 */
export function resolveUploadOriginalFileName(
  req: Request,
  multerOriginalName: string,
): string {
  const fromField = req.body?.originalFileName;
  const raw =
    typeof fromField === "string" && fromField.trim().length > 0
      ? fromField.trim()
      : multerOriginalName;
  const base = path.basename(raw);
  if (base.length === 0 || base.includes("..")) {
    const fallback = path.basename(multerOriginalName);
    return fallback.length > 0 ? fallback : "upload";
  }
  return base.length > MAX_ORIGINAL_FILE_NAME_LEN
    ? base.slice(0, MAX_ORIGINAL_FILE_NAME_LEN)
    : base;
}