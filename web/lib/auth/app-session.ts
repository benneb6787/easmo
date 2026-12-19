import { getAuthMe, type AuthMeResult } from "@/lib/api/auth";
import { shouldClearSessionCookie } from "@/lib/auth/session-auth-errors";
import type { AppSession } from "@/types/AppSession";
import type { PermissionInfo } from "@/types/Permission";

export type AppSessionLoadResult =
  | { session: AppSession; clearSessionCookie?: false }
  | { session: null; clearSessionCookie: boolean };

export type AppProfileLoadResult =
  | { profile: AppProfile; clearSessionCookie?: false }
  | { profile: null; clearSessionCookie: boolean };

export type AppProfile = AppSession & {
    permissions: PermissionInfo;
};

export function mapAuthMeToAppSession(data: AuthMeResult): AppSession {
  return {
    userInfo: {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
    },
    workspaceInfo: {
      id: data.workspace.id,
      name: data.workspace.name,
    },
    membershipInfo: {
      id: data.membership.id,
      userId: data.membership.userId,
      workspaceId: data.membership.workspaceId,
      role: data.membership.role,
    },
  };
}

export function mapAuthMeToAppProfile(data: AuthMeResult): AppProfile {
  return {
    ...mapAuthMeToAppSession(data),
    permissions: { ...data.permissions },
  };
}

function authMeFailureMeta(errorCode: string): { clearSessionCookie: boolean } {
  return { clearSessionCookie: shouldClearSessionCookie(errorCode) };
}

export async function loadAppSessionFromApi(): Promise<AppSessionLoadResult> {
  const result = await getAuthMe();
  if (!result.ok) {
    return { session: null, ...authMeFailureMeta(result.errorCode) };
  }
  return { session: mapAuthMeToAppSession(result.data) };
}

export async function loadAppProfileFromApi(): Promise<AppProfileLoadResult> {
  const result = await getAuthMe();
  if (!result.ok) {
    return { profile: null, ...authMeFailureMeta(result.errorCode) };
  }
  return { profile: mapAuthMeToAppProfile(result.data) };
}