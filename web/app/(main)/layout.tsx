import MainLayout from "@/components/layout/MainLayout";
import { adminMenus, companyAdminMenus, memberMenus } from "@/config/navigation";
import { AppSession } from "@/types/AppSession";
import { MenuGroup } from "@/types/MenuGroup";
import { Theme } from "@radix-ui/themes";
import { redirect } from "next/navigation";
import AppSessionProvider from "@/context/AppSessionProvider";

export default function RootLayout({ children }: LayoutProps<"/">) {
    const session : AppSession = {
        userInfo: {
            name: "홍길동",
            email: "hong@example.com",
        },
        workspaceInfo: {
            name: "Company A",
        },
        membershipInfo: {
            role: "MEMBER",
        },
    } as AppSession;

    
    if(!session.userInfo && !session.workspaceInfo && !session.membershipInfo) {
        redirect("/login");
    }

    let menus: MenuGroup[] = [];
    if(session.membershipInfo.role === "MEMBER") {
        menus = memberMenus;
    } else if(session.membershipInfo.role === "COMPANY_ADMIN") {
        menus = companyAdminMenus;
    } else if(session.membershipInfo.role === "SYSTEM_ADMIN") {
        menus = adminMenus;
    }

    return (
        <AppSessionProvider session={session}>
            <Theme accentColor="green" grayColor="olive" radius="medium">
                <MainLayout menus={menus}>{children}</MainLayout>
            </Theme>
        </AppSessionProvider>
    
  );
}