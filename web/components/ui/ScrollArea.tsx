import type { ComponentProps } from "react";
import { ScrollArea as RadixScrollArea } from "@radix-ui/themes";

type ScrollAreaProps = ComponentProps<typeof RadixScrollArea>;

export default function ScrollArea({
    scrollbars = "vertical",
    className,
    children,
    ref,
    ...props
}: ScrollAreaProps) {
    return (
        <RadixScrollArea
            ref={ref}
            type="auto"
            scrollbars={scrollbars}
            className={["h-full w-full min-h-0", className ?? ""].join(" ").trim()}
            {...props}
        >
            {children}
        </RadixScrollArea>
    );
}