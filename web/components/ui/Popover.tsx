import { Popover as PopoverPrimitive } from "@radix-ui/themes";

export default function Popover({
    content,
    width="360px",
    children,
    ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root> & {
    content?: React.ReactNode
    width?: string
    children: React.ReactNode,
}) {
    return (
        <PopoverPrimitive.Root {...props}>
            <PopoverPrimitive.Trigger>
                {children}
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Content width={width} size="1">
                {content}
            </PopoverPrimitive.Content>
        </PopoverPrimitive.Root>
    )
}

export function PopoverClose({
    children,
}: React.ComponentProps<typeof PopoverPrimitive.Close> & {
    children: React.ReactNode,
}) {
    return (
        <PopoverPrimitive.Close>
            {children}
        </PopoverPrimitive.Close>
    )
}