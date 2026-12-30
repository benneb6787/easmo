import path from "node:path";

const UNSAFE_SEGMENT = /[^a-zA-Z0-9._-]+/g;

/** 로컬 시각 `YYYYMMDDHHmmss` (예: 20261227132200) */
export function formatStorageTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}` +
    `${pad(date.getMonth() + 1)}` +
    `${pad(date.getDate())}` +
    `${pad(date.getHours())}` +
    `${pad(date.getMinutes())}` +
    `${pad(date.getSeconds())}`
  );
}

function sanitizeBaseName(baseName: string): string {
  const trimmed = baseName.trim().replace(UNSAFE_SEGMENT, "_");
  return trimmed.length > 0 ? trimmed : "file";
}

/**
 * 저장 파일명: `{userId}_{원본베이스명}_{YYYYMMDDHHmmss}{확장자}`
 */
export function buildStoredUploadFileName(
  userId: string,
  originalFileName: string,
  now: Date = new Date(),
): string {
  const base = path.basename(originalFileName);
  const ext = path.extname(base);
  const nameWithoutExt = ext ? base.slice(0, -ext.length) : base;
  const safeBase = sanitizeBaseName(nameWithoutExt);
  const safeExt = ext.replace(/[^a-zA-Z0-9.]+/g, "");
  const timestamp = formatStorageTimestamp(now);
  return `${userId}_${safeBase}_${timestamp}${safeExt}`;
}

const SAFE_DOWNLOAD_NAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const SAFE_DOWNLOAD_EXT = /^[a-zA-Z0-9]{1,16}$/;

export type ParsedDownloadRequest = {
  storageFileName: string;
  clientFileName: string;
  deleteAfterDownload: boolean;
};

function splitExtension(base: string): { namePart: string; extension: string } | null {
  const dotIndex = base.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === base.length - 1) {
    return null;
  }
  return {
    namePart: base.slice(0, dotIndex),
    extension: base.slice(dotIndex + 1),
  };
}

/** `storage/downloads` 디스크 파일명 — 베이스명만·ASCII 안전 문자 */
export function parseStorageFileName(
  raw: string,
): { fullName: string; extension: string } | null {
  const trimmed = raw.trim();
  const base = path.basename(trimmed);
  if (base !== trimmed || base.length === 0) {
    return null;
  }

  const parts = splitExtension(base);
  if (!parts) {
    return null;
  }

  const { namePart, extension } = parts;
  if (
    !SAFE_DOWNLOAD_NAME.test(namePart) ||
    !SAFE_DOWNLOAD_EXT.test(extension)
  ) {
    return null;
  }

  return { fullName: base, extension };
}

/** 브라우저 저장 파일명 — 확장자는 분리·검증, 베이스명은 한글 등 허용 */
export function parseClientDownloadFileName(
  raw: string,
): { fullName: string; extension: string } | null {
  const trimmed = raw.trim();
  const base = path.basename(trimmed);
  if (base !== trimmed || base.length === 0 || base.includes("..")) {
    return null;
  }

  const parts = splitExtension(base);
  if (!parts) {
    return null;
  }

  const { namePart, extension } = parts;
  if (
    namePart.length === 0 ||
    /[/\\:\0]/.test(namePart) ||
    !SAFE_DOWNLOAD_EXT.test(extension)
  ) {
    return null;
  }

  return { fullName: base, extension };
}

function parseDeleteAfterQuery(value: unknown): boolean {
  if (value === undefined || value === null) {
    return false;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return v === "true" || v === "1" || v === "yes";
  }
  return false;
}

export function parseDownloadFileQuery(
  query: Record<string, unknown>,
): ParsedDownloadRequest | null {
  const fileNameRaw = query.fileName;
  const downloadAsRaw = query.downloadAs;

  if (typeof fileNameRaw !== "string" || typeof downloadAsRaw !== "string") {
    return null;
  }

  const storage = parseStorageFileName(fileNameRaw);
  const client = parseClientDownloadFileName(downloadAsRaw);
  if (!storage || !client) {
    return null;
  }

  return {
    storageFileName: storage.fullName,
    clientFileName: client.fullName,
    deleteAfterDownload: parseDeleteAfterQuery(
      query.deleteAfter ?? query.deleteAfterDownload,
    ),
  };
}