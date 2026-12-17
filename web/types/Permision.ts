export type PermisionInfo = {
    canApproveCampaign: boolean;
};

export const PermisionLabel: Record<keyof PermisionInfo, string> = {
    canApproveCampaign: "캠페인 승인 권한"
}