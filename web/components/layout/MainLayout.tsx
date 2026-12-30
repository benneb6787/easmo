"use client";

import { useState } from "react";
import MobileSidebar from "./MobileSidebar";
import Sidebar from "./Sidebar";
import { MenuGroup } from "@/types/MenuGroup";

export default function MainLayout({
    menus,
    children,
}: {
    menus: MenuGroup[];
    children: React.ReactNode;
}): React.ReactNode {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    return (
        <div className="flex h-screen flex-col overflow-hidden">
            <MobileSidebar
                menus={menus}
                open={mobileNavOpen}
                onOpenChange={setMobileNavOpen}
            />
            <div className="flex min-h-0 flex-1 overflow-hidden" inert={mobileNavOpen ? true : undefined}>
                <Sidebar menus={menus} />
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden min-w-0 bg-background text-foreground">
                    {children}
                </div>
            </div>
        </div>
    );
}