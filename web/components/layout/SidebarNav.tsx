"use client";

import { MenuGroup } from "@/types/MenuGroup";
import { Fragment } from "react";
import Link from "next/link";
import { iconMap } from "./Sidebar";
import { usePathname } from "next/navigation";

type SidebarNavVariant = "responsive" | "full";

export default function SidebarNav({ menus, variant = "responsive", toggleSidebar }: { menus: MenuGroup[], variant?: SidebarNavVariant, toggleSidebar?: () => void }) : React.ReactNode {
    const pathname = usePathname();
    const isFull = variant === "full";
    
    return (
        <>
            {menus.map((menu, index) => (
                <Fragment key={menu.title}>
                    <div className={
                        isFull ? 
                        "text-sm font-medium text-sidebar-primary ml-2 mt-3 mb-1 overflow-hidden text-ellipsis whitespace-nowrap cursor-default" : 
                        "hidden lg:block text-sm font-medium text-sidebar-primary ml-2 overflow-hidden text-ellipsis whitespace-nowrap cursor-default"
                    }>{menu.title}</div>
                    <ul key={menu.title} className={isFull ? "flex flex-col gap-3" : "flex flex-col gap-2 lg:flex-col lg:gap-2"}>
                        {menu.items.map((item) => {
                            const Icon = iconMap[item.icon as keyof typeof iconMap];
                            const isActive = pathname === item.href;
                            const linkBaseClass = isFull ? 
                                "w-full flex items-center text-sidebar-foreground hover:bg-sidebar-accent/50 p-3 cursor-pointer" :
                                "lg:w-full flex items-center text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md p-2 cursor-pointer";

                            const textClass = isFull ? 
                                "text-sm font-medium text-sidebar-foreground ml-2 overflow-hidden text-ellipsis whitespace-nowrap" :
                                "hidden lg:block text-sm font-medium text-sidebar-foreground ml-2 overflow-hidden text-ellipsis whitespace-nowrap";

                            return (
                                <li 
                                key={item.href} 
                                className={isFull ? "flex justify-center" : "flex justify-center lg:justify-start"}>
                                    <Link
                                        href={item.href}
                                        key={item.href}
                                        className={ isActive ? linkBaseClass + (isFull ? " transparent" : " bg-sidebar-accent") : linkBaseClass}
                                        onClick={isFull ? toggleSidebar : undefined}
                                    >
                                        {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                                        <span className={textClass}>{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    {index < menus.length - 1 && (
                        <hr className="my-2" />
                    )}
                </Fragment>
            ))}
        </>
    );
}