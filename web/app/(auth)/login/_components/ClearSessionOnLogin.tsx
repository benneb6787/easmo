"use client";

import { clearSessionCookie } from "@/actions/auth/clearSession";
import { LOGIN_CLEAR_SESSION_PARAM } from "@/lib/auth/login-redirect";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

/** RSC에서 `/me` 실패 후 `?clearSession=1`로 온 경우 쿠키 정리 */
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