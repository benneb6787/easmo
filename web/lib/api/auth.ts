import { cache } from "react";
import type { WorkspaceRole } from "@/types/Membership";
import {
  apiFail,
  apiOk,
  ClientErrorCode,
  type ApiResult,
} from "./result";
import { parseEasmoSessionSetCookie, createSession } from "../auth/session";
import { buildSessionRequestInit } from "./session-fetch";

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

export type AuthMeResult = {
  user: {
    id: string;
    name: string;
    email: string;
  };
  workspace: {
    id: string;
    name: string;
  };
  membership: {
    id: string;
    userId: string;
    workspaceId: string;
    role: WorkspaceRole;
  };
  permissions: {
    canApproveCampaign: boolean;
  };
};

export type PostLoginResult = ApiResult<LoginResponseData>;
export type PostLogoutResult = ApiResult<{ ok: true }>;
export type GetAuthMeResult = ApiResult<AuthMeResult>;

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

function parseAuthMe(json: unknown): AuthMeResult | null {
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

function parseLogoutResponse(json: unknown): { ok: true } | null {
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

const apiBase = () => process.env.NEXT_PUBLIC_API_SERVICE_URL ?? "";

export async function postLogin(params: LoginParams): Promise<PostLoginResult> {
  try {
    const response = await fetch(`${apiBase()}/auth/login`, {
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
      const err = json as { error?: { message?: string } } | null;
      return apiFail(
        ClientErrorCode.HTTP,
        err?.error?.message ?? "로그인에 실패했습니다.",
      );
    }

    const parsed = parseLoginResponse(json);
    if (parsed === null) {
      return apiFail(
        ClientErrorCode.INVALID_RESPONSE,
        "로그인 응답 형식이 올바르지 않습니다.",
      );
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
          maxAgeSec: parsed.session.maxAgeSec ?? parsedSessionCookie.maxAgeSec,
        });
      }
    }

    return apiOk(parsed);
  } catch (error) {
    console.error(error);
    return apiFail(ClientErrorCode.NETWORK, "로그인에 실패했습니다.");
  }
}

export async function postLogout(): Promise<PostLogoutResult> {
  try {
    const init = await buildSessionRequestInit({ method: "POST" });
    const response = await fetch(`${apiBase()}/auth/logout`, init);
    const json: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return apiFail(ClientErrorCode.HTTP, "로그아웃에 실패했습니다.");
    }

    const parsed = parseLogoutResponse(json);
    if (parsed === null) {
      return apiFail(
        ClientErrorCode.INVALID_RESPONSE,
        "로그아웃 응답 형식이 올바르지 않습니다.",
      );
    }

    return apiOk(parsed);
  } catch (error) {
    console.error(error);
    return apiFail(ClientErrorCode.NETWORK, "로그아웃에 실패했습니다.");
  }
}

export const getAuthMe = cache(async (): Promise<GetAuthMeResult> => {
  try {
    const init = await buildSessionRequestInit({ method: "GET" });
    const response = await fetch(`${apiBase()}/auth/me`, init);
    const json: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const err = json as { error?: { code?: string; message?: string } } | null;
      return apiFail(
        err?.error?.code ?? ClientErrorCode.HTTP,
        err?.error?.message ?? "내 정보를 불러오지 못했습니다.",
      );
    }

    const parsed = parseAuthMe(json);
    if (parsed === null) {
      return apiFail(
        ClientErrorCode.INVALID_RESPONSE,
        "내 정보 응답 형식이 올바르지 않습니다.",
      );
    }

    return apiOk(parsed);
  } catch (error) {
    console.error(error);
    return apiFail(ClientErrorCode.NETWORK, "내 정보를 불러오지 못했습니다.");
  }
});

export type ChangePasswordParams = {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
};

export async function postChangePassword(params: ChangePasswordParams) {
  try {
    const init = await buildSessionRequestInit({ 
      headers: {
        "Content-Type": "application/json"
      },
      method: "PATCH", 
      body: JSON.stringify(params) 
    });
    const response = await fetch(`${apiBase()}/auth/password`, init);
    const json: unknown = await response.json().catch(() => null);
    
    if (!response.ok) {
      const err = json as { error?: { code?: string; message?: string } } | null;
      return apiFail(
        err?.error?.code ?? ClientErrorCode.HTTP,
        err?.error?.message ?? "비밀번호 변경에 실패했습니다.",
      );
    }
    
    return apiOk({ ok: true });
  } catch (error) {
    console.error(error);
    return apiFail(ClientErrorCode.NETWORK, "비밀번호 변경에 실패했습니다.");
  }
}