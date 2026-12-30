import { Tooltip as RadixTooltip } from "@radix-ui/themes";

export default function Tooltip({ content, children }: { 
    content: string, 
    children: React.ReactNode 
}) {
    return (
        <RadixTooltip content={content}>
            {children}
        </RadixTooltip>
    );
}