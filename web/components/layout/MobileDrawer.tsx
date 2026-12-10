"use client";

import { MenuGroup } from "@/types/MenuGroup";
import SidebarNav from "./SidebarNav";
import { XIcon } from "lucide-react";
import { useEffect, useRef } from "react";

type SidebarNavVariant = "responsive" | "full";

export default function MobileDrawer({
    menus,
    mobileOpen,
    closeSidebar,
}: {
    menus: MenuGroup[];
    mobileOpen: boolean;
    closeSidebar: () => void;
}): React.ReactNode {
    const variant = "full" as SidebarNavVariant;
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!mobileOpen) {
            return;
        }
        closeButtonRef.current?.focus();
    }, [mobileOpen]);

    return (
        <div
            className={`fixed inset-0 z-50 transition-transform duration-300 ${
                mobileOpen
                    ? "translate-x-0 pointer-events-auto"
                    : "-translate-x-full pointer-events-none"
            }`}
            aria-hidden={!mobileOpen}
            inert={mobileOpen ? undefined : true}
        >
            <div className="absolute inset-0 bg-sidebar p-2">
                <div className="flex justify-end p-2 border-b">
                    <button
                        ref={closeButtonRef}
                        type="button"
                        className={
                            "p-2 rounded-md border border-transparent hover:bg-sidebar-accent " +
                            "outline-none focus:ring-0 focus-visible:ring-0 focus-visible:border-sidebar-focus"
                        }
                        onClick={closeSidebar}
                        aria-label="메뉴 닫기"
                    >
                        <XIcon className="size-4" aria-hidden />
                    </button>
                </div>
                <SidebarNav menus={menus} variant={variant} toggleSidebar={closeSidebar} />
            </div>
        </div>
    );
}