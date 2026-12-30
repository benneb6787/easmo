import { ApiResult, apiOk, apiFail, ClientErrorCode } from "./result";
import { ApiErrorPayload, requestApi } from "./request";
import { parseEasmoSessionSetCookie, createSession } from "../auth/session";
import type { UserInfo, WorkspaceInfo } from "@/types/AppSession";
import type { MembershipInfo } from "@/types/Membership";
import type { PermissionInfo } from "@/types/Permission";

export type LoginParams = {
    email: string;
    password: string;
    remember?: boolean;
};

export type LoginResponseData = {
    ok: true;
    session: {
        cookieName: "easmo_session";
        maxAgeSec: number;
    };
};

export type LogoutResponseData = {
    ok: true;
};

export type AuthMeResult = {
    user: UserInfo;
    workspace: WorkspaceInfo;
    membership: MembershipInfo;
    permissions: PermissionInfo;
}

export type ChangePasswordParams = {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
};

export type ChangePasswordResponseData = {
    ok: true;
};

function parseLoginResponse(json: unknown): LoginResponseData | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const data = (json as { data?: unknown }).data;
    if (typeof data !== "object" || data === null) {
        return null;
    }

    const d = data as LoginResponseData;
    if (
        d.ok !== true || 
        d.session?.cookieName !== "easmo_session" || 
        typeof d.session?.maxAgeSec !== "number"
    ) {
        return null;
    }

    return d;
}

function parseLogoutResponse(json: unknown): LogoutResponseData | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const data = (json as { data?: unknown }).data;
    if (
        typeof data === "object" &&
        data !== null &&
        (data as { ok?: unknown }).ok === true
    ) {
        return { ok: true };
    }

    return null;
}

function parseAuthMeResponse(json: unknown): AuthMeResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const data = (json as { data?: unknown }).data;
    if (typeof data !== "object" || data === null) {
        return null;
    }

    const d = data as AuthMeResult;
    if (
        typeof d.user?.id !== "string" ||
        typeof d.user?.name !== "string" ||
        typeof d.user?.email !== "string" ||
        typeof d.workspace?.id !== "string" ||
        typeof d.workspace?.name !== "string" ||
        typeof d.membership?.id !== "string" ||
        typeof d.membership?.userId !== "string" ||
        typeof d.membership?.workspaceId !== "string" ||
        typeof d.membership?.role !== "string" ||
        typeof d.permissions?.canApproveCampaign !== "boolean"
    ) {
        return null;
    }

    return d;
}

function parseChangePasswordResponse(json: unknown): ChangePasswordResponseData | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const data = (json as { data?: unknown }).data;
    if (
        typeof data !== "object" && 
        data === null &&
        (data as { ok?: boolean }).ok === true
    ) {
        return { ok: true };
    }

    return null;
}

export async function postLogin(
    params: LoginParams
): Promise<ApiResult<LoginResponseData>> {
    const apiErrorCode = {
        NETWORK: {
            errorCode: ClientErrorCode.NETWORK.errorCode,
            errorMessage: "로그인에 실패했습니다.",
        },
        INVALID_RESPONSE: {
            errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
            errorMessage: "로그인 응답 형식이 올바르지 않습니다.",
        }
    }
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_SERVICE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: params.email,
                password: params.password,
                ...(params.remember === true ? { remember: true } : {}),
            }),
            credentials: "include",
            cache: "no-store",
        });

        const json: unknown = await response.json().catch(() => null);
        if (!response.ok) {
            const apiError = json as ApiErrorPayload;
            const { code, message } = apiError.error;
            return apiFail(message, code);
        } 

        const parseData = parseLoginResponse(json);
        if (parseData === null) {
            const { errorCode, errorMessage } = apiErrorCode.INVALID_RESPONSE;
            return apiFail(errorMessage, errorCode);
        }
        
        const setCookieLines: string[] = 
            typeof response.headers.getSetCookie === "function"
                ? response.headers.getSetCookie()
                : (() => {
                    const single = response.headers.get("set-cookie");
                    return single ? [single] : [];
                })();

        const setCookieLine = setCookieLines[0];
        if (setCookieLine) {
            const parsedSessionCookie = parseEasmoSessionSetCookie(setCookieLine);
            if (parsedSessionCookie !== null) {
                await createSession({
                    token: parsedSessionCookie.token,
                    maxAgeSec: parseData.session.maxAgeSec ?? parsedSessionCookie.maxAgeSec,
                });
            }
        }

        return apiOk(parseData);
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            throw error;
        }

        const { errorCode, errorMessage } = apiErrorCode.NETWORK;
        return apiFail(errorMessage, errorCode);
    }
}

export async function postLogout(): Promise<ApiResult<LogoutResponseData>> {
    const apiErrorCode = {
        NETWORK: {
            errorCode: ClientErrorCode.NETWORK.errorCode,
            errorMessage: "로그아웃에 실패했습니다.",
        },
        INVALID_RESPONSE: {
            errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
            errorMessage: "로그아웃 응답 형식이 올바르지 않습니다.",
        }
    }
    return await requestApi(
        "/auth/logout", 
        { method: "POST" }, 
        parseLogoutResponse, 
        apiErrorCode
    );
}

export async function getAuthMe(): Promise<ApiResult<AuthMeResult>> {
    const apiErrorCode = {
        NETWORK: {
            errorCode: ClientErrorCode.NETWORK.errorCode,
            errorMessage: "내 정보를 불러오지 못했습니다.",
        },
        INVALID_RESPONSE: {
            errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
            errorMessage: "내 정보 응답 형식이 올바르지 않습니다.",
        }
    }
    return await requestApi(
        "/auth/me", 
        undefined, 
        parseAuthMeResponse, 
        apiErrorCode
    );
}

export async function postChangePassword(params: ChangePasswordParams): Promise<ApiResult<ChangePasswordResponseData>> {
    const apiErrorCode = {
        NETWORK: {
            errorCode: ClientErrorCode.NETWORK.errorCode,
            errorMessage: "비밀번호 변경에 실패했습니다.",
        },
        INVALID_RESPONSE: {
            errorCode: ClientErrorCode.INVALID_RESPONSE.errorCode,
            errorMessage: "비밀번호 변경 응답 형식이 올바르지 않습니다.",
        }
    }
    return await requestApi(
        "/auth/password", 
        { method: "PATCH", body: JSON.stringify(params) }, 
        parseChangePasswordResponse, 
        apiErrorCode
    );
}