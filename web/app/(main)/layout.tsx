import MainLayout from "@/components/layout/MainLayout";
import { adminMenus, companyAdminMenus, memberMenus } from "@/config/navigation";
import { MenuGroup } from "@/types/MenuGroup";
import { redirect } from "next/navigation";
import AppSessionProvider from "@/context/AppSessionProvider";
import { loadAppSessionFromApi } from "@/lib/auth/app-session";
import { loginRedirectPath } from "@/lib/auth/login-redirect";
import ToastProvider from "@/components/ui/Toast/Toast";
export default async function RootLayout({ children }: LayoutProps<"/">) {
    const { session, clearSessionCookie } = await loadAppSessionFromApi();
    if (!session) {
        redirect(loginRedirectPath(clearSessionCookie));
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
            <ToastProvider>
                <MainLayout menus={menus}>{children}</MainLayout>
            </ToastProvider>
        </AppSessionProvider>
    );
}