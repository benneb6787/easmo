"use client";

import { MenuGroup } from "@/types/MenuGroup";
import { Fragment } from "react";
import Link from "next/link";
import { iconMap } from "./Sidebar";
import { usePathname } from "next/navigation";

type SidebarNavVariant = "responsive" | "full";

const navStyles = {
    groupTitle: {
        full: "text-sm font-medium text-sidebar-primary ml-2 mt-3 mb-1 overflow-hidden text-ellipsis whitespace-nowrap cursor-default",
        responsive:
            "hidden lg:block text-sm font-medium text-sidebar-primary ml-2 overflow-hidden text-ellipsis whitespace-nowrap cursor-default",
    },
    itemList: {
        full: "flex flex-col gap-3",
        responsive: "flex flex-col gap-2 lg:flex-col lg:gap-2",
    },
    itemWrapper: {
        full: "flex justify-center",
        responsive: "flex justify-center lg:justify-start",
    },
    link: {
        full: {
            base:
                "w-full flex items-center text-sidebar-foreground rounded-md border border-transparent p-3 cursor-pointer " +
                "outline-none focus:ring-0 focus-visible:ring-0 focus-visible:border-sidebar-focus",
            active: "bg-sidebar-accent",
            inactive: "hover:bg-sidebar-accent/50",
        },
        responsive: {
            base:
                "lg:w-full flex items-center text-sidebar-foreground rounded-md border border-transparent p-2 cursor-pointer " +
                "outline-none focus:ring-0 focus-visible:ring-0 focus-visible:border-sidebar-focus",
            active: "bg-sidebar-accent",
            inactive: "hover:bg-sidebar-accent/50",
        },
    },
    itemLabel:
        "text-sm font-medium text-sidebar-foreground ml-2 overflow-hidden text-ellipsis whitespace-nowrap",
} as const;

function linkClassName(variant: SidebarNavVariant, isActive: boolean): string {
    const { base, active, inactive } = navStyles.link[variant];
    return [base, isActive ? active : inactive].join(" ");
}

export default function SidebarNav({
    menus,
    variant = "responsive",
    toggleSidebar,
}: {
    menus: MenuGroup[];
    variant?: SidebarNavVariant;
    toggleSidebar?: () => void;
}): React.ReactNode {
    const pathname = usePathname();
    const isFull = variant === "full";

    return (
        <>
            {menus.map((menu, index) => (
                <Fragment key={menu.title}>
                    <div className={navStyles.groupTitle[variant]}>{menu.title}</div>
                    <ul className={navStyles.itemList[variant]}>
                        {menu.items.map((item) => {
                            const Icon = iconMap[item.icon as keyof typeof iconMap];
                            const isActive = pathname.startsWith(item.href);

                            return (
                                <li key={item.href} className={navStyles.itemWrapper[variant]}>
                                    <Link
                                        href={item.href}
                                        aria-current={isActive ? "page" : undefined}
                                        className={linkClassName(variant, isActive)}
                                        onClick={isFull ? toggleSidebar : undefined}
                                    >
                                        {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                                        {isFull ? (
                                            <span className={navStyles.itemLabel}>{item.label}</span>
                                        ) : (
                                            <>
                                                <span className="sr-only lg:hidden">{item.label}</span>
                                                <span className={`hidden lg:block ${navStyles.itemLabel}`}>
                                                    {item.label}
                                                </span>
                                            </>
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    {index < menus.length - 1 && <hr className="my-2" />}
                </Fragment>
            ))}
        </>
    );
}