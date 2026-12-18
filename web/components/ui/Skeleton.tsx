import { Skeleton as RadixSkeleton } from "@radix-ui/themes";

export default function Skeleton({ className, children }: { 
    className?: string, 
    children?: React.ReactNode 
}) {
    return (
        <RadixSkeleton className={className}>
            {children}
        </RadixSkeleton>
    )
}