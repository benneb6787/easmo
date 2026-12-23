"use client";

import { logout } from "@/actions/auth/logout";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { AppSession } from "@/types/AppSession";
import { ChevronDown, Lock, LogOut, UserCog } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useContext, useId } from "react";
import { focusVisibleOutlinePrimary } from "@/components/constants/focus-styles";

const profileMenuItemClass = [
    "flex items-center gap-2 p-2 rounded-md border border-transparent cursor-pointer",
    "hover:bg-sidebar-accent/50",
    focusVisibleOutlinePrimary,
].join(" ");

export default function ProfileMenu() {
    const appSession = useContext(AppSessionContext);
    if(!appSession) {
        return null;
    }
    
    return (
        <ProfileMenuContent session={appSession} />
    );
}

function ProfileMenuContent({ session }: { session: AppSession }) {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const menuRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const menuButtonId = useId();
    const menuId = useId();

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleResize = () => {
            setIsOpen(false);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || !isOpen) {
                return;
            }
            setIsOpen(false);
            menuButtonRef.current?.focus();
        };
        document.addEventListener('click', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        if (isOpen) {
            window.addEventListener("resize", handleResize);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener("resize", handleResize);
        };
    }, [isOpen]);

    const { userInfo, workspaceInfo } = session;
    return (
        <div
            className={[
                "relative",
                "lg:w-full",
            ].join(" ")}
            ref={menuRef}
        >
            <button
                type="button"
                ref={menuButtonRef}
                id={menuButtonId}
                aria-controls={isOpen ? menuId : undefined}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className={[
                    "flex items-center gap-2 rounded-md border border-transparent cursor-pointer",
                    "lg:w-full lg:p-2 lg:border-border lg:hover:bg-sidebar-accent/50",
                    focusVisibleOutlinePrimary,
                ].join(" ")}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div
                    className={[
                        "flex items-center justify-center size-8 rounded-full border border-transparent bg-badge text-badge-foreground",
                        "hover:bg-badge-hover",
                        "lg:hover:bg-badge",
                        "transition-colors",
                    ].join(" ")}
                >
                    <span className="text-sm font-bold">{userInfo.name.slice(0, 1)}</span>
                </div>
                <div
                    className={[
                        "hidden flex-col items-start",
                        "lg:flex",
                    ].join(" ")}
                >
                    <span className="text-xs font-semibold text-muted-foreground">{workspaceInfo.name}</span>
                    <span className="text-sm font-medium">{userInfo.name}</span>
                </div>
                <div
                    className={[
                        "hidden ml-auto mr-1",
                        "lg:block",
                    ].join(" ")}
                >
                    <ChevronDown className="size-3 text-muted-foreground" aria-hidden />
                </div>
            </button>
            {
                isOpen && (
                    <div
                        id={menuId}
                        aria-labelledby={menuButtonId}
                        className={[
                            "absolute z-50 origin-top-right right-0 top-full mt-3 w-58 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-lg",
                            "md:left-0 md:right-auto md:top-auto md:bottom-full md:mb-3 md:w-58",
                        ].join(" ")}
                    >
                        <div
                            className={[
                                "flex flex-col px-1 py-1",
                                "lg:hidden",
                            ].join(" ")}
                        >
                            <div className="flex flex-col items-start gap-1 cursor-default">
                                <span className="text-xs font-semibold text-muted-foreground">{workspaceInfo.name}</span>
                                <span className="text-sm font-medium">{userInfo.name}</span>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <div className="lg:hidden my-2 h-px bg-border" />
                            <Link 
                                href="/profile"
                                className={profileMenuItemClass}
                                onClick={() => { setIsOpen(false); }}
                            >
                                <UserCog className="size-4" aria-hidden />
                                <span className="text-sm">개인정보 관리</span>
                            </Link>
                            <Link 
                                href="/password"
                                className={profileMenuItemClass}
                                onClick={() => { setIsOpen(false); }}
                            >
                                <Lock className="size-4" aria-hidden />
                                <span className="text-sm">비밀번호 변경</span>
                            </Link>
                            <div className="my-2 h-px bg-border" />
                            <form
                                action={async () => {
                                    await logout();
                                    setIsOpen(false);
                                }}
                                onSubmit={() => { setIsOpen(false); }}
                            >
                                <button
                                    type="submit"
                                    className={[profileMenuItemClass, "w-full"].join(" ")}
                                >
                                    <LogOut className="size-4" aria-hidden />
                                    <span className="text-sm">로그아웃</span>
                                </button>
                            </form>
                        </div>
                    </div>
                )
            }
        </div>
    );
}