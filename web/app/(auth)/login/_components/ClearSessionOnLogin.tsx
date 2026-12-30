"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useEffect } from "react";
import { clearSessionCookie } from "@/actions/auth/clearSession";
import { LOGIN_CLEAR_SESSION_PARAM } from "@/lib/auth/login-redirect";

export default function ClearSessionOnLogin() {
    const searchParams = useSearchParams();
    const didRun = useRef(false);

    useEffect(() => {
        if (didRun.current) {
            return;
        }
        if (searchParams.get(LOGIN_CLEAR_SESSION_PARAM) !== "1") {
            return;
        }
        didRun.current = true;
        void clearSessionCookie();
    }, [searchParams]);

    return null;
}