import { Progress as ProgressPrimitive } from "@radix-ui/themes";

type ProgressProps = {
    value: number;
    duration: number;
}

export default function Progress({
    value,
    duration,
}: ProgressProps) {
    return (
        <div className="flex flex-row items-center gap-2">
            <ProgressPrimitive 
                variant="surface"
                radius="small"
                size="2"
                value={value}
                duration={`${duration}ms`}
            />
            <div className="text-sm text-gray-500 cursor-default">
                {value}%
            </div>
        </div>
    )
}