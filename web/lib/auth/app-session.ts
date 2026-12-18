import { getAuthMe, type AuthMeResult } from "@/lib/api/auth";
import type { AppSession } from "@/types/AppSession";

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

export async function loadAppSessionFromApi(): Promise<AppSession | null> {
  const result = await getAuthMe();
  if (!result.ok) {
    return null;
  }
  return mapAuthMeToAppSession(result.data);
}