import { MenuIcon } from "lucide-react";
import { focusVisibleOutlineSidebar } from "@/components/constants/focus-styles";
import ProfileMenu from "./ProfileMenu";

export default function MobileHeader({ toggleSidebar }: { toggleSidebar: () => void }) {  
  return (
    <header
      className={[
        "flex h-12 items-center justify-between border-b border-box px-2",
        "lg:justify-between lg:px-3",
      ].join(" ")}
    >
      <button
        onClick={toggleSidebar}
        className={[
          "p-2 rounded-md border border-transparent",
          "hover:bg-sidebar-accent",
          focusVisibleOutlineSidebar,
        ].join(" ")}
      >
        <MenuIcon className="size-4" />
      </button>

      <ProfileMenu />
    </header>
  );
}