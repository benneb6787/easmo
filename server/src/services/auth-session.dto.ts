import type { Role } from "../generated/prisma/client.js";

export type AuthMeDto = {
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
    role: Role;
  };
  permissions: {
    canApproveCampaign: boolean;
  };
};

type CompanyUserWithRelations = {
  id: string;
  companyId: string;
  userId: string;
  role: Role;
  user: { id: string; name: string; email: string };
  company: { id: string; name: string };
  permissions: { canApproveCampaign: boolean } | null;
};

export function toAuthMeDto(membership: CompanyUserWithRelations): AuthMeDto {
  return {
    user: {
      id: membership.user.id,
      name: membership.user.name,
      email: membership.user.email,
    },
    workspace: {
      id: membership.company.id,
      name: membership.company.name,
    },
    membership: {
      id: membership.id,
      userId: membership.userId,
      workspaceId: membership.companyId,
      role: membership.role,
    },
    permissions: {
      canApproveCampaign: membership.permissions?.canApproveCampaign ?? false,
    },
  };
}