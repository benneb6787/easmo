"use client";

import { MenuGroup } from "@/types/MenuGroup";
import Link from "next/link";
import { useEffect, useState } from "react";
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
import logoImage from "@/public/logo.png";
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
    const [inertOnMobile, setInertOnMobile] = useState(false);

    useEffect(() => {
        const media = "(max-width: 767px)";
        const update = () => setInertOnMobile(window.matchMedia(media).matches);
        update();
        const mq = window.matchMedia(media);
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);

    return (
        <aside
            className={[
                "hidden flex-col shrink-0 w-14 border-r bg-sidebar text-sidebar-foreground",
                "sticky top-0 h-screen z-10",
                "md:flex",
                "lg:w-64",
            ].join(" ")}
            inert={inertOnMobile ? true : undefined}
        >
            <div
                className={[
                    "flex h-14 items-center justify-center",
                    "lg:justify-between lg:px-3",
                ].join(" ")}
            >
                <Link href="/home" className="flex items-center gap-2">
                <Image src={logoImage} alt="logo" width={26} height={26} />
                <div
                    className={[
                        "hidden text-xl font-bold text-primary",
                        "lg:block",
                    ].join(" ")}
                >
                    EASMO
                </div> 
                </Link>
            </div>
            
            <nav className="flex flex-1 flex-col gap-1 p-2 sidebar sidebar-foreground sidebar-border">
                <SidebarNav menus={menus} />
            </nav>
            
            <div
                className={[
                    "flex h-14 items-center justify-center",
                    "lg:mb-3 lg:justify-between lg:px-3",
                ].join(" ")}
            >
                <ProfileMenu />
            </div>            
        </aside>
    )
}