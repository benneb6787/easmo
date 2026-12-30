import { Separator as RadixSeparator } from "@radix-ui/themes";

export default function Separator({ direction = "horizontal" }: { 
    direction?: "horizontal" | "vertical" 
})   {
    return (
        <RadixSeparator size="4" orientation={direction} />
    )
}