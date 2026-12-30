export type WorkspaceRole = "SYSTEM_ADMIN" | "COMPANY_ADMIN" | "MEMBER";

export const WorkspaceRoleLabel: Record<WorkspaceRole, string> = {
    SYSTEM_ADMIN: "시스템 관리자",
    COMPANY_ADMIN: "회사 관리자",
    MEMBER: "사용자",
};

export interface MembershipInfo {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
}