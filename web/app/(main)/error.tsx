"use client";

import Button from "@/components/ui/Button";

export default function Error({
    error, 
    reset
}: {
    error: Error, 
    reset: () => void
}) {
    return (
        <div className="flex flex-col items-center justify-center h-screen gap-2">
            <h1>문제가 발생했습니다.</h1>
            <Button onClick={reset}>다시 시도</Button>
        </div>
    )
}