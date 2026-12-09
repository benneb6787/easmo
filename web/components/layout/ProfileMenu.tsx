"use client";

import { logout } from "@/actions/auth/logout";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { Lock, LogOut, User, UserCog } from "lucide-react";
import { useEffect, useRef, useState, useContext } from "react";

export default function ProfileMenu() {
    const appSession = useContext(AppSessionContext);
    if(!appSession) {
        return null;
    }
    const { userInfo, workspaceInfo } = appSession;
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleResize = () => {
            console.log('resize');
            setIsOpen(false);
        };
        document.addEventListener('click', handleClickOutside);
        window.addEventListener('resize', handleResize);
        return () => {
            document.removeEventListener('click', handleClickOutside);
            window.removeEventListener('resize', handleResize);
        }
    })
    
    return (
        <div className="relative lg:w-full" ref={menuRef}>
            <div 
                className= "lg:w-full flex items-center gap-2" 
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="size-8 rounded-full flex items-center justify-center border border-transparent bg-accent text-sidebar-primary transition-colors hover:bg-primary/15 outline-none focus:border-accent-focus focus:ring-0 focus-visible:border-accent-focus focus-visible:ring-0 cursor-pointer">
                    <span className="text-sm font-bold text-sidebar-primary">{userInfo.name.slice(0, 1)}</span>
                </div>
                <div className="lg:flex hidden flex items-left flex-col cursor-default">
                    <span className="text-xs font-semibold text-muted-foreground">{workspaceInfo.name}</span>
                    <span className="text-sm font-medium">{userInfo.name}</span>
                </div>
            </div>
            {
                isOpen && (
                    <div className={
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
                            <div 
                                className="flex items-center gap-2 cursor-pointer hover:bg-accent/50 rounded-md p-2 " 
                                onClick={() => { setIsOpen(false); }}
                            >
                                <UserCog className="size-4" />
                                <span className="text-sm">개인정보 관리</span>
                            </div>
                            <div 
                                className="flex items-center gap-2 cursor-pointer hover:bg-accent/50 rounded-md p-2 " 
                                onClick={() => { setIsOpen(false); }}
                            >
                                <Lock className="size-4" />
                                <span className="text-sm">비밀번호 변경</span>
                            </div>
                            <div className="h-px bg-border my-2" />
                            <div 
                                className="flex items-center gap-2 cursor-pointer hover:bg-accent/50 rounded-md p-2 " 
                                onClick={logout}
                            >
                                <LogOut className="size-4" />
                                <span className="text-sm">로그아웃</span>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
}