"use client";

import { useEffect, useRef, useState } from "react";
import Tooltip from "../Tooltip";

type TruncatedTextProps = {
    children: React.ReactNode;
}

export default function TruncatedText({
    children,
}: TruncatedTextProps) {
    const cellRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const [isTruncated, setIsTruncated] = useState(false);
    
    useEffect(() => {
        const element = cellRef.current;
        if (!element) return;

        const observer = new ResizeObserver(() => {
            const element = textRef.current;
            if (!element) return;

            setIsTruncated(
                element.scrollWidth > element.clientWidth
            );
        });
        observer.observe(element);
        return () => {
            observer.disconnect();
        }
    }, []);

    useEffect(() => {
        const element = textRef.current;
        cellRef.current = element?.parentElement as HTMLDivElement;
        if (!element) return;
        
        const checkTruncated = () => {
            setIsTruncated(
                element.scrollWidth > element.clientWidth
            );
        };
        const frame = requestAnimationFrame(checkTruncated);

        return () => {
            cancelAnimationFrame(frame);
        }
    }, [children]);
    
    const text = (
        <span className="truncate block" ref={textRef}>{children}</span>
    );
    
    return (
        isTruncated ? (
            <Tooltip content={children as string}>
                {text}
            </Tooltip>
        ) : (
            text
        )
    );
}