import MobileSidebar from "./MobileSidebar";
import Sidebar from "./Sidebar";
import { MenuGroup } from "@/types/MenuGroup";
import Header from "./Header";

export default function MainLayout({ menus, children }: { menus: MenuGroup[], children: React.ReactNode}) : React.ReactNode {
    return (
        <div className="min-h-screen flex flex-col">
            <MobileSidebar menus={menus}/>
            <div className="flex flex-1">
                <Sidebar menus={menus} />
                <div className="flex-1 flex flex-col">
                    <Header />
                    {children}
                </div>
            </div>
        </div>
    );
}
