import { MenuGroup } from "@/types/MenuGroup";
import Link from "next/link";
import {
    Users,
    Funnel,
    Megaphone,
    BadgeCheck,
    BarChart3,
    UserCog,
    Building,
    Building2,
    FileCog
} from "lucide-react";
import Image from "next/image";
import SidebarNav from "./SidebarNav";
import ProfileMenu from "./ProfileMenu";

export const iconMap = {
    users: Users,
    funnel: Funnel,
    megaphone: Megaphone,
    badgeCheck: BadgeCheck,
    barChart3: BarChart3,
    userCog: UserCog,
    building: Building,
    building2: Building2,
    fileCog: FileCog
};
export default function Sidebar({ menus }: { menus: MenuGroup[] }) : React.ReactNode {
    return (
        <aside className="hidden md:flex shrink-0 flex-col w-14 lg:w-64 border-r">
            <div className="flex h-14 items-center justify-center lg:justify-between lg:px-3">
                <Link href="/home" className="flex items-center gap-2">
                <Image src="/logo.png" alt="logo" width={26} height={26} />
                <div className="hidden lg:block text-xl font-bold text-primary">EASMO</div> 
                </Link>
            </div>
            
            <nav className="flex flex-col gap-1 p-2 sidebar sidebar-foreground sidebar-border flex-1">
                <SidebarNav menus={menus} />
            </nav>
            
            <div className="flex h-14 items-center justify-center lg:justify-between lg:px-3 mb-2">
                <ProfileMenu />
            </div>            
        </aside>
    )
}
