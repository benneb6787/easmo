export type PermissionInfo = {
    canApproveCampaign: boolean;
};

export const PermissionLabel: Record<keyof PermissionInfo, string> = {
    canApproveCampaign: "캠페인 승인 권한",
};