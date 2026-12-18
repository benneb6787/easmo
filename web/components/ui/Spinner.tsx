import { Spinner as RadixSpinner } from "@radix-ui/themes";

export default function Spinner({text = "로딩 중..."}: {text?: string}) {
    return (
        <div className="flex flex-col items-center gap-2">
            <RadixSpinner size="3"/>
            {text ? <p className="text-sm text-foreground cursor-default">{text}</p> : null}
        </div>
    )
}