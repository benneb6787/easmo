import { ApiResult, apiOk, apiFail, ClientErrorCode } from "./result";
import { buildSessionRequestInit } from "./session-fetch";

export type ApiErrorPayload = {
    error: {
        code: string;
        message: string;
    };
};

export type ApiErrorCode = {
    NETWORK?: {
        errorCode: string;
        errorMessage: string;
    },
    INVALID_RESPONSE: {
        errorCode: string;
        errorMessage: string;
    };
};

export async function requestApi<TData>(
    url: string,
    options: RequestInit | undefined,
    parseSuccess: (json: unknown) => TData | null,
    apiErrorCode?: ApiErrorCode
) : Promise<ApiResult<TData>> {
    try {
        const o = options ?? {};
        const headers = new Headers(o.headers);
        if (
            o.method === "POST"
            || o.method === "PUT"
            || o.method === "PATCH"
            || o.method === "DELETE"
        ) {
            headers.set("Content-Type", "application/json");
        }

        const init = await buildSessionRequestInit({
            ...o,
            headers,
        });
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_SERVICE_URL}${url}`, init);
        const json: unknown = await response.json().catch(() => null);
        
        if (!response.ok) {
            const apiError = json as ApiErrorPayload;
            const { code, message } = apiError.error;
            return apiFail(message, code);
        } 

        const data = parseSuccess(json);
        if (data === null) {
            const { errorCode, errorMessage } = apiErrorCode?.INVALID_RESPONSE ?? ClientErrorCode.INVALID_RESPONSE;
            return apiFail(errorMessage, errorCode);
        }
        return apiOk(data);

    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            throw error;
        }

        const { errorCode, errorMessage } = apiErrorCode?.NETWORK ?? ClientErrorCode.NETWORK;
        return apiFail(errorMessage, errorCode);
    }
}
