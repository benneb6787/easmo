import { buildSessionRequestInit } from "./session-fetch";
import type { ApiResult } from "./result";
import { apiFail, apiOk, ClientErrorCode } from "./result";
import type { FileUploadResult } from "@/types/Files";

type FileUploadPayload = {
    data: FileUploadResult;
};

function parseFileUpload(json: unknown): FileUploadResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const payload = json as FileUploadPayload;
    if (
        typeof payload.data?.storedFileName !== "string" ||
        typeof payload.data?.originalFileName !== "string"
    ) {
        return null;
    }
    return payload.data;
}

type ApiErrorPayload = {
    error: {
        code: string;
        message: string;
    };
};

export async function postFileUpload(
    file: Blob,
    originalFileName?: string,
): Promise<ApiResult<FileUploadResult>> {
    try {
        const form = new FormData();
        const resolvedName =
            originalFileName ??
            (file instanceof File ? file.name : undefined) ??
            "upload";
        if (originalFileName) {
            form.append("originalFileName", originalFileName);
        }
        form.append("file", file, resolvedName);

        const init = await buildSessionRequestInit({
            method: "POST",
            body: form,
            cache: "no-store",
        });

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_SERVICE_URL}/files/upload`, init);
        const json: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            const apiError = json as ApiErrorPayload;
            const code =
                typeof apiError?.error?.code === "string"
                    ? apiError.error.code
                    : ClientErrorCode.INVALID_RESPONSE.errorCode;
            const message =
                typeof apiError?.error?.message === "string"
                    ? apiError.error.message
                    : ClientErrorCode.INVALID_RESPONSE.errorMessage;
            return apiFail(message, code);
        }

        const data = parseFileUpload(json);
        if (data === null) {
            return apiFail(
                ClientErrorCode.INVALID_RESPONSE.errorMessage,
                ClientErrorCode.INVALID_RESPONSE.errorCode,
            );
        }
        return apiOk(data);
    } catch {
        return apiFail(
            ClientErrorCode.NETWORK.errorMessage,
            ClientErrorCode.NETWORK.errorCode,
        );
    }
}

export type FileDownloadOptions = {
    fileName: string;
    downloadAs: string;
    deleteAfter?: boolean;
};

type FileDownloadProxyResult =
    | { ok: true; response: Response }
    | { ok: false; errorCode: string; errorMessage: string; httpStatus: number };

function buildExpressFileDownloadUrl(options: FileDownloadOptions): string | null {
    const base = process.env.NEXT_PUBLIC_API_SERVICE_URL;
    if (!base) {
        return null;
    }
    const params = new URLSearchParams({
        fileName: options.fileName,
        downloadAs: options.downloadAs,
    });
    if (options.deleteAfter) {
        params.set("deleteAfter", "true");
    }
    return `${base}/files/download?${params.toString()}`;
}

/** Route Handler: Express 파일 스트림을 그대로 프록시 */
export async function proxyFileDownload(
    options: FileDownloadOptions,
): Promise<FileDownloadProxyResult> {
    const url = buildExpressFileDownloadUrl(options);
    if (!url) {
        return {
            ok: false,
            errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
            errorMessage: ClientErrorCode.INVALID_RESPONSE.errorMessage,
            httpStatus: 500,
        };
    }

    try {
        const init = await buildSessionRequestInit({
            method: "GET",
            cache: "no-store",
        });
        const response = await fetch(url, init);

        if (!response.ok) {
            const json: unknown = await response.json().catch(() => null);
            const apiError = json as ApiErrorPayload;
            const code =
                typeof apiError?.error?.code === "string"
                    ? apiError.error.code
                    : ClientErrorCode.INVALID_RESPONSE.errorCode;
            const message =
                typeof apiError?.error?.message === "string"
                    ? apiError.error.message
                    : ClientErrorCode.INVALID_RESPONSE.errorMessage;
            return {
                ok: false,
                errorCode: code,
                errorMessage: message,
                httpStatus: response.status,
            };
        }

        if (!response.body) {
            return {
                ok: false,
                errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
                errorMessage: ClientErrorCode.INVALID_RESPONSE.errorMessage,
                httpStatus: 502,
            };
        }

        return { ok: true, response };
    } catch {
        return {
            ok: false,
            errorCode: ClientErrorCode.NETWORK.errorCode,
            errorMessage: ClientErrorCode.NETWORK.errorMessage,
            httpStatus: 502,
        };
    }
}