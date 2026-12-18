import { getAuthMe, type AuthMeResult } from "@/lib/api/auth";
import { deleteSession } from "@/lib/auth/session";
import { shouldClearSessionCookie } from "@/lib/auth/session-auth-errors";
import type { AppSession } from "@/types/AppSession";
import type { PermissionInfo } from "@/types/Permission";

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

async function handleAuthMeFailure(errorCode: string): Promise<null> {
  if (shouldClearSessionCookie(errorCode)) {
    await deleteSession();
  }
  return null;
}

export async function loadAppSessionFromApi(): Promise<AppSession | null> {
  const result = await getAuthMe();
  if (!result.ok) {
    return handleAuthMeFailure(result.errorCode);
  }
  return mapAuthMeToAppSession(result.data);
}

export async function loadAppProfileFromApi(): Promise<AppProfile | null> {
  const result = await getAuthMe();
  if (!result.ok) {
    return handleAuthMeFailure(result.errorCode);
  }
  return mapAuthMeToAppProfile(result.data);
}