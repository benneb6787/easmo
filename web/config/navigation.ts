import { MenuGroup } from "@/types/MenuGroup";
export const memberMenus: MenuGroup[] = [{
        title: "management",
        items: [
            { id: "customers", label: "고객 관리", href: "/customers", icon: "users" },
            { id: "customer-groups", label: "고객군 관리", href: "/segments", icon: "funnel" },
            { id: "campaigns", label: "캠페인 관리", href: "/campaigns", icon: "megaphone" },
            { id: "campaign-approval", label: "캠페인 승인", href: "/approvals", icon: "badgeCheck", requiredPermission: "CAN_APPROVE_CAMPAIGN" },
        ]
    }, {
        title: "dashboard",
        items: [
            { id: "insights-dashboard", label: "인사이트", href: "/dashboard", icon: "barChart3" },
        ]
    }
];

export const companyAdminMenus: MenuGroup[] = [{
        title: "management",
        items: [    
            { id: "companies", label: "고객 관리", href: "/customers", icon: "users" },
            { id: "account-management", label: "계정 및 권한 관리", href: "/settings", icon: "userCog" },
        ]
    }, {
        title: "dashboard",
        items: [
            { id: "company-dashboard", label: "회사 운영 Dashboard", href: "/dashboard", icon: "building" },
        ]
    }
];
    
export const adminMenus: MenuGroup[] = [{
    title: "management",
    items: [
        { id: "companies", label: "회사 관리", href: "/admin/companies", icon: "building2" },
        { id: "account-management", label: "계정 및 권한 관리", href: "/admin/accounts", icon: "userCog" },
        { id: "service-policies", label: "서비스 정책 관리", href: "/admin/policies", icon: "fileCog" }
    ]
}];
