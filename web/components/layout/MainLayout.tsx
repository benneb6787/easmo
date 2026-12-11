"use client";

import { useState } from "react";
import MobileSidebar from "./MobileSidebar";
import Sidebar from "./Sidebar";
import { MenuGroup } from "@/types/MenuGroup";
import Header from "./Header";

export default function MainLayout({
    menus,
    children,
}: {
    menus: MenuGroup[];
    children: React.ReactNode;
}): React.ReactNode {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col">
            <MobileSidebar
                menus={menus}
                open={mobileNavOpen}
                onOpenChange={setMobileNavOpen}
            />
            <div className="flex flex-1" inert={mobileNavOpen ? true : undefined}>
                <Sidebar menus={menus} />
                <div className="flex flex-1 flex-col">
                    <Header />
                    <div className="p-4">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}