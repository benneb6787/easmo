import { RefObject, useLayoutEffect, useState, useRef, useEffect } from "react";

type UseDataGridVirtualViewportProps<T> = {
    enabled: boolean;
    scrollResetKey: string | number;
    handleLoadMore: () => Promise<void>;
}

type DataGridVirtualViewport = {
    scrollAreaRef: RefObject<HTMLDivElement | null>;
    sentinelRef: RefObject<HTMLDivElement | null>;
    onScroll: () => void;
    scrollTop: number;
    viewportHeight: number;
}

export const useDataGridVirtualViewport = <T,>({
    enabled,
    scrollResetKey,
    handleLoadMore
}: UseDataGridVirtualViewportProps<T>): DataGridVirtualViewport => {
    const [scrollTop, setScrollTop] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(0);

    const scrollAreaRef = useRef<HTMLDivElement | null>(null);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const onScroll = () => {
        if(!enabled) return;

        const viewport = scrollAreaRef.current;
        if(!viewport) return;

        const scrollTop = viewport.scrollTop; // 현재 스크롤된 거리
        setScrollTop(scrollTop);
    }

    const update = () => {
        const viewport = scrollAreaRef.current;
        if(!viewport) return;
        setViewportHeight(viewport.clientHeight);
    }

    useLayoutEffect(() => {
        if(!enabled) return;

        const viewport = scrollAreaRef.current;
        if(!viewport) return;

        update();
        const rafId = requestAnimationFrame(() => update());

        const observer = new ResizeObserver(() => update());
        observer.observe(viewport);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(rafId);
        };
    }, [enabled]);

    useEffect(() => {
        const viewport = scrollAreaRef.current;
        const sentinel = sentinelRef.current;

        if(!viewport || !sentinel) return;

        const observer = new IntersectionObserver((entries) => {
            const entry = entries[0];
            if(!entry) return;

            if(entry.isIntersecting) {
                handleLoadMore();
            }
        }, {
            root: viewport,
            rootMargin: "0px 0px 300px 0px",
            threshold: 0,
        })
        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [handleLoadMore]);

    const resetScrollTop = () => {
        const viewport = scrollAreaRef.current;
        if(!viewport) return;

        viewport.scrollTop = 0;
        setScrollTop(0);
    }

    useLayoutEffect(() => {
        resetScrollTop();
        const rafId = requestAnimationFrame(() => resetScrollTop());

        return () => cancelAnimationFrame(rafId);
    }, [scrollResetKey]);

    return {
        scrollAreaRef,
        sentinelRef,
        onScroll,
        scrollTop,
        viewportHeight,
    };
}