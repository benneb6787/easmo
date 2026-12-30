"use client";
import { useEffect } from "react";
import MobileDrawer from "./MobileDrawer";
import MobileHeader from "./MobileHeader";
import { MenuGroup } from "@/types/MenuGroup";

export default function MobileSidebar({
    menus,
    open,
    onOpenChange,
}: {
    menus: MenuGroup[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}): React.ReactNode {
    const toggleSidebar = () => {
        onOpenChange(!open);
    };

    const closeSidebar = () => {
        onOpenChange(false);
    };

    useEffect(() => {
        const media = "(min-width: 768px)";

        const closeWhenLeavingMobile = () => {
            if (window.matchMedia(media).matches) {
                onOpenChange(false);
            }
        };

        closeWhenLeavingMobile();
        const desktop = window.matchMedia(media);
        desktop.addEventListener("change", closeWhenLeavingMobile);
        window.addEventListener("resize", closeWhenLeavingMobile);

        return () => {
            desktop.removeEventListener("change", closeWhenLeavingMobile);
            window.removeEventListener("resize", closeWhenLeavingMobile);
        };
    }, [onOpenChange]);

    return (
        <div className="md:hidden">
            <div inert={open ? true : undefined}>
                <MobileHeader toggleSidebar={toggleSidebar} />
            </div>
            <MobileDrawer menus={menus} mobileOpen={open} closeSidebar={closeSidebar} />
        </div>
    );
}