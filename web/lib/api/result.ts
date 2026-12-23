export type ApiResult<TData> = {
    ok: true;
    data: TData;
} | {
    ok: false;
    errorCode: string;
    errorMessage: string;
};

export const ClientErrorCode = {
    HTTP: {
        errorCode: "CLIENT_HTTP",
        errorMessage: "HTTP 오류가 발생했습니다.",
    },
    NETWORK: {
        errorCode: "CLIENT_NETWORK",
        errorMessage: "네트워크 오류가 발생했습니다.",
    },
    INVALID_RESPONSE: {
        errorCode: "CLIENT_INVALID_RESPONSE",
        errorMessage: "서버 응답 형식이 올바르지 않습니다.",
    },
    INVALID_PARAMS: {
        errorCode: "CLIENT_INVALID_PARAMS",
        errorMessage: "잘못된 요청 파라미터입니다.",
    }
};

export function apiOk<TData>(data: TData): ApiResult<TData> {
    return { ok: true, data };
}

export function apiFail(
    errorMessage: string,
    errorCode?: string
): ApiResult<never> {
    return { ok: false, errorCode: errorCode ?? "", errorMessage };
}