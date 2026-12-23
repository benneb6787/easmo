import type { AuthMeResult } from "@/lib/api/auth";
import type { AppSession } from "@/types/AppSession";
import type { PermissionInfo } from "@/types/Permission";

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

export function mapAuthMeToAppProfile(
    data: AuthMeResult,
): AppSession & { permissions: PermissionInfo } {
    return {
        ...mapAuthMeToAppSession(data),
        permissions: { ...data.permissions },
    };
}