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
        <div>
            <h1>문제가 발생했습니다.</h1>
            <Button onClick={reset}>다시 시도</Button>
        </div>
    )
}