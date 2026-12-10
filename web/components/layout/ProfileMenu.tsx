"use client";

import { logout } from "@/actions/auth/logout";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { AppSession } from "@/types/AppSession";
import { ChevronDown, Lock, LogOut, UserCog } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useContext, useId } from "react";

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
        <div className="relative lg:w-full" ref={menuRef}>
            <button
                type="button"
                ref={menuButtonRef}
                id={menuButtonId}
                aria-controls={isOpen ? menuId : undefined}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className= {
                    "flex items-center gap-2 cursor-pointer " +
                    "lg:w-full lg:border lg:rounded-md lg:p-2 lg:hover:bg-sidebar-accent/50"
                }
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className={
                    "size-8 rounded-full flex items-center justify-center border border-transparent " +
                    "bg-accent text-sidebar-primary transition-colors hover:bg-primary/15 outline-none " +
                    "focus:border-accent-focus focus:ring-0 focus-visible:border-accent-focus focus-visible:ring-0 " +
                    "lg:hover:bg-accent text-sidebar-primary"
                }>
                    <span className="text-sm font-bold text-accent-foreground">{userInfo.name.slice(0, 1)}</span>
                </div>
                <div className="hidden lg:flex items-start flex-col">
                    <span className="text-xs font-semibold text-muted-foreground">{workspaceInfo.name}</span>
                    <span className="text-sm font-medium">{userInfo.name}</span>
                </div>
                <div className="hidden lg:block ml-auto mr-1">
                    <ChevronDown className="size-3 text-muted-foreground" aria-hidden />
                </div>
            </button>
            {
                isOpen && (
                    <div
                        id={menuId}
                        aria-labelledby={menuButtonId}
                        className={
                        "absolute z-50 origin-top-right rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-none " +
                        "right-0 top-full mt-3 w-58 " +
                        "md:left-0 md:right-auto md:top-auto md:bottom-full md:mb-3 md:w-58" // desktop + tablet
                    }>
                        <div className="flex flex-col lg:hidden px-1 py-1">
                            <div className="flex items-left flex-col gap-1 cursor-default">
                                <span className="text-xs font-semibold text-muted-foreground">{workspaceInfo.name}</span>
                                <span className="text-sm font-medium">{userInfo.name}</span>
                            </div>
                            <div className="h-px bg-border my-2" />
                        </div>
                        <div className="flex flex-col">
                            <Link 
                                href="/profile"
                                className="flex items-center gap-2 cursor-pointer hover:bg-sidebar-accent/50 rounded-md p-2 " 
                                onClick={() => { setIsOpen(false); }}
                            >
                                <UserCog className="size-4" aria-hidden />
                                <span className="text-sm">개인정보 관리</span>
                            </Link>
                            <Link 
                                href="/password"
                                className="flex items-center gap-2 cursor-pointer hover:bg-sidebar-accent/50 rounded-md p-2 " 
                                onClick={() => { setIsOpen(false); }}
                            >
                                <Lock className="size-4" aria-hidden />
                                <span className="text-sm">비밀번호 변경</span>
                            </Link>
                            <div className="h-px bg-border my-2" />
                            <form
                                action={logout}
                                onSubmit={() => { setIsOpen(false); }}
                            >
                                <button
                                    type="submit"
                                    className="w-full flex items-center gap-2 cursor-pointer hover:bg-sidebar-accent/50 rounded-md p-2 " 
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