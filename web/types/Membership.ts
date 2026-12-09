export type WorkspaceRole = "SYSTEM_ADMIN" | "COMPANY_ADMIN" | "MEMBER";

export interface MembershipInfo {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
}