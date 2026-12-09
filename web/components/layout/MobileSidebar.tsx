"use client";
import { useEffect, useState } from "react";
import MobileDrawer from "./MobileDrawer";
import MobileHeader from "./MobileHeader";
import { MenuGroup } from "@/types/MenuGroup";

export default function MobileSidebar({menus}: {menus:MenuGroup[]}) : React.ReactNode {
    const [isOpen, setIsOpen] = useState(false);
    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    const closeSidebar = () => {
        setIsOpen(false);
    };

    useEffect(() => {
        const media = "(min-width: 768px)";

        const closeWhenLeavingMobile = () => {
            if (window.matchMedia(media).matches) {
                setIsOpen(false);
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
    }, []);

    return (
        <div className="md:hidden">
            <MobileHeader toggleSidebar={toggleSidebar}/>
            <MobileDrawer menus={menus} mobileOpen={isOpen} closeSidebar={closeSidebar} />
        </div>
    );
}