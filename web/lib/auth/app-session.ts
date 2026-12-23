import type { AppSession } from "@/types/AppSession";
import type { PermissionInfo } from "@/types/Permission";
import { mapAuthMeToAppProfile, mapAuthMeToAppSession } from "@/lib/map/app-session";
import { shouldClearSessionCookie } from "./session-auth-errors";
import { getAuthMe } from "@/lib/api/auth";

export type AppSessionLoadResult = {
    session: AppSession;
    clearSessionCookie?: boolean;
} | {
    session: null;
    clearSessionCookie: boolean;
}

export type AppProfileLoadResult = {
    profile: AppProfile;
    clearSessionCookie?: boolean;
} | {
    profile: null;
    clearSessionCookie: boolean;
}

export type AppProfile = AppSession & {
    permissions: PermissionInfo;
}

export function authMeFailureMeta(errorCode: string): { clearSessionCookie: boolean } {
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