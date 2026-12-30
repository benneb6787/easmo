import type { MembershipInfo } from "./Membership";

export interface UserInfo {
    id: string;
    name: string;
    email: string;
    profileImage?: string;
}

export interface WorkspaceInfo {
    id: string;
    name: string;
    description?: string;
}

export type AppSession = {
    userInfo: UserInfo;
    workspaceInfo: WorkspaceInfo;
    membershipInfo: MembershipInfo;
};