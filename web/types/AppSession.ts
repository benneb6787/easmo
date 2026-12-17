import { UserInfo } from "./UserInfo";
import { WorkspaceInfo } from "./WorkspaceInfo";
import { MembershipInfo } from "./Membership";
export type AppSession = {
    userInfo: UserInfo;
    workspaceInfo: WorkspaceInfo;
    membershipInfo: MembershipInfo;
}