export interface MenuGroup {
    title: string;
    items: MenuItem[];
}

export interface MenuItem {
    id: string;
    label: string;
    href: string;
    icon: string;
    requiredPermission?: "CAN_APPROVE_CAMPAIGN"
}