"use client";

import * as React from "react";
import {
    Popover as PopoverPrimitive,
    Text,
    Theme,
} from "@radix-ui/themes";
import { Tooltip as TooltipPrimitive } from "radix-ui";

export default function Popover({
    content,
    width = "360px",
    height,
    tooltip,
    children,
    open: openProp,
    defaultOpen,
    onOpenChange,
    ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root> & {
    content?: React.ReactNode;
    width?: string;
    height?: string;
    tooltip?: string;
    children: React.ReactNode;
}) {
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false);
    const popoverOpen = openProp ?? internalOpen;

    const handlePopoverOpenChange = React.useCallback(
        (next: boolean) => {
            if (openProp === undefined) {
                setInternalOpen(next);
            }
            onOpenChange?.(next);
        },
        [openProp, onOpenChange],
    );

    const trigger = (
        <PopoverPrimitive.Trigger>{children}</PopoverPrimitive.Trigger>
    );

    return (
        <PopoverPrimitive.Root
            open={openProp}
            defaultOpen={defaultOpen}
            onOpenChange={tooltip ? handlePopoverOpenChange : onOpenChange}
            {...props}
        >
            {tooltip ? (
                <TooltipPrimitive.Root open={popoverOpen ? false : undefined}>
                    <TooltipPrimitive.Trigger asChild>
                        {trigger}
                    </TooltipPrimitive.Trigger>
                    <TooltipPrimitive.Portal>
                        <Theme asChild>
                            <TooltipPrimitive.Content
                                sideOffset={4}
                                collisionPadding={10}
                                side="bottom"
                                className="rt-TooltipContent"
                            >
                                <Text as="p" className="rt-TooltipText" size="1">
                                    {tooltip}
                                </Text>
                                <TooltipPrimitive.Arrow className="rt-TooltipArrow" />
                            </TooltipPrimitive.Content>
                        </Theme>
                    </TooltipPrimitive.Portal>
                </TooltipPrimitive.Root>
            ) : (
                trigger
            )}
            <PopoverPrimitive.Content width={width} height={height} size="1">
                {content}
            </PopoverPrimitive.Content>
        </PopoverPrimitive.Root>
    );
}

export function PopoverClose({
    children,
}: React.ComponentProps<typeof PopoverPrimitive.Close> & {
    children: React.ReactNode;
}) {
    return (
        <PopoverPrimitive.Close>{children}</PopoverPrimitive.Close>
    );
}