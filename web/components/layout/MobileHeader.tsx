"use client";

import Link from "next/link";
import Image from "next/image";
import { MenuIcon } from "lucide-react";
import ProfileMenu from "./ProfileMenu";
import { UserInfo } from "@/types/UserInfo";
import { WorkspaceInfo } from "@/types/WorkspaceInfo";

export default function MobileHeader({ toggleSidebar }: { toggleSidebar: () => void }) {  
  return (
    <header className="flex h-12 items-center justify-between border-b lg:justify-between lg:px-3 border-box px-2">
      <button
        onClick={toggleSidebar}
        className="p-2 rounded-md hover:bg-sidebar-accent"
      >
        <MenuIcon className="size-4" />
      </button>

      <ProfileMenu />
    </header>
  );
}