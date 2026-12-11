"use client";

import { MenuGroup } from "@/types/MenuGroup";
import { Fragment } from "react";
import Link from "next/link";
import { iconMap } from "./Sidebar";
import { usePathname } from "next/navigation";
import { focusVisibleOutlineSidebar } from "@/components/constants/focus-styles";

type SidebarNavVariant = "responsive" | "full";

const navStyles = {
    groupTitle: {
        full: "ml-2 mt-3 mb-1 text-sm font-medium text-sidebar-primary overflow-hidden text-ellipsis whitespace-nowrap cursor-default",
        responsive: [
            "hidden ml-2 text-sm font-medium text-sidebar-primary overflow-hidden text-ellipsis whitespace-nowrap cursor-default",
            "lg:block",
        ].join(" "),
    },
    itemList: {
        full: "flex flex-col gap-3",
        responsive: [
            "flex flex-col gap-2",
            "lg:flex-col lg:gap-2",
        ].join(" "),
    },
    itemWrapper: {
        full: "flex justify-center",
        responsive: [
            "flex justify-center",
            "lg:justify-start",
        ].join(" "),
    },
    link: {
        full: {
            base: [
                "flex items-center w-full p-3 rounded-md border border-transparent text-sidebar-foreground cursor-pointer",
                focusVisibleOutlineSidebar,
            ].join(" "),
            active: "bg-sidebar-accent",
            inactive: "hover:bg-sidebar-accent/50",
        },
        responsive: {
            base: [
                "flex items-center p-2 rounded-md border border-transparent text-sidebar-foreground cursor-pointer",
                "lg:w-full",
                focusVisibleOutlineSidebar,
            ].join(" "),
            active: "bg-sidebar-accent",
            inactive: "hover:bg-sidebar-accent/50",
        },
    },
    itemLabel:
        "ml-2 text-sm font-medium text-sidebar-foreground overflow-hidden text-ellipsis whitespace-nowrap",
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
                                                <span className="sr-only lg:hidden">
                                                    {item.label}
                                                </span>
                                                <span
                                                    className={[
                                                        `hidden ${navStyles.itemLabel}`,
                                                        "lg:block",
                                                    ].join(" ")}
                                                >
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