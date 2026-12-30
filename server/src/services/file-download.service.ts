import fs from "node:fs/promises";
import path from "node:path";
import {
  ApiError,
  ApiErrors40,
  ApiErrors44,
} from "../lib/api-error-codes.js";
import { parseDownloadFileQuery } from "../lib/stored-file-name.js";
import { downloadsDir } from "../lib/storage-paths.js";

export type FileDownloadTarget = {
  absolutePath: string;
  storageFileName: string;
  clientFileName: string;
  deleteAfterDownload: boolean;
};

export function resolveFileDownloadTarget(
  query: Record<string, unknown>,
): FileDownloadTarget {
  const parsed = parseDownloadFileQuery(query);
  if (!parsed) {
    throw new ApiError(ApiErrors40.fileDownloadParamsInvalid);
  }

  const absolutePath = path.join(downloadsDir, parsed.storageFileName);
  return {
    absolutePath,
    storageFileName: parsed.storageFileName,
    clientFileName: parsed.clientFileName,
    deleteAfterDownload: parsed.deleteAfterDownload,
  };
}

/** `downloads` 디렉터리 밖으로 나가는 경로·존재하지 않는 파일을 거부한다. */
export async function assertDownloadFileReadable(
  target: FileDownloadTarget,
): Promise<void> {
  const resolvedDownloads = await fs.realpath(downloadsDir).catch(() => null);
  if (!resolvedDownloads) {
    throw new ApiError(ApiErrors44.downloadableFileNotFound);
  }

  let resolvedFile: string;
  try {
    resolvedFile = await fs.realpath(target.absolutePath);
  } catch {
    throw new ApiError(ApiErrors44.downloadableFileNotFound);
  }

  const relative = path.relative(resolvedDownloads, resolvedFile);
  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    throw new ApiError(ApiErrors40.fileDownloadParamsInvalid);
  }

  try {
    const stat = await fs.stat(resolvedFile);
    if (!stat.isFile()) {
      throw new ApiError(ApiErrors44.downloadableFileNotFound);
    }
  } catch (e) {
    if (e instanceof ApiError) {
      throw e;
    }
    throw new ApiError(ApiErrors44.downloadableFileNotFound);
  }

  target.absolutePath = resolvedFile;
}