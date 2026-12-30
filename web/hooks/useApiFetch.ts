"use client";

import { useDialog } from "@/context/DialogContext";
import { useToast } from "@/context/ToastContext";
import type { ApiResult } from "@/lib/api/result";
import { isSessionAuthApiResult } from "@/lib/auth/check-session-error";
import { useRouter } from "next/navigation";
import { loginRedirectPath } from "@/lib/auth/login-redirect";
import { clearSessionCookieForAuthError } from "@/actions/auth/clearSession";
import { useCallback } from "react";

export type ApiFetchFunction = <T>(
    input: RequestInfo, 
    init?: RequestInit
) => Promise<ApiResult<T>>;

export function useApiFetch(): ApiFetchFunction {
    const { openDialog } = useDialog();
    const { addToast } = useToast();
    const router = useRouter();

    return useCallback(async function apiFetch<T>(
        input: RequestInfo,
        init?: RequestInit,
    ): Promise<ApiResult<T>> {
        const response = await fetch(input, init);
        const result = (await response.json()) as ApiResult<T>;
        if (!result.ok) {
            if (isSessionAuthApiResult(result)) {
                openDialog(result.errorMessage, () => {
                    const clearSessionAndRedirect = (async() => {
                        await clearSessionCookieForAuthError(result.errorCode);
                        router.push(loginRedirectPath(true));
                    })
                    clearSessionAndRedirect();
                });
            } else {
                addToast({
                    message: result.errorMessage,
                    type: "error",
                });
            }
            return result;
        }
        return result;
    }, [addToast, openDialog, router]);
}