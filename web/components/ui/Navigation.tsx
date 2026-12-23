"use client";
import Button from "@/components/ui/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState, useEffect } from "react";

type NavigationProps = {
    initialPageIndex: number, 
    pageSize: number, 
    totalCount: number,
    alignment?: "left" | "center" | "right",
    onChangeIndex?: (index: number) => void
}

export default function Navigation({ 
    initialPageIndex, 
    pageSize, 
    totalCount, 
    alignment = "center",
    onChangeIndex 
}: NavigationProps) {
    const [pageIndex, setPageIndex] = useState(initialPageIndex);
    const totalPages = Math.ceil(totalCount / pageSize);
    
    useEffect(() => {
        onChangeIndex?.(pageIndex);
    }, [pageIndex]);
    
    return (
        <div className={[
            "flex flex-row gap-2 items-center", 
            alignment === "left" && "justify-start",
            alignment === "center" && "justify-center",
            alignment === "right" && "justify-end",
        ].join(" ")}
        style={{
            justifyContent: alignment
        }}
        >
            <Button 
                variant="soft"
                size="icon-sm"
                disabled={pageIndex <= 1}
                onClick={() => setPageIndex(pageIndex - 1)}
            >
                <ChevronLeftIcon />
            </Button>
            {
                pageIndex - 1 > 1 && (
                    <>
                        <Button 
                            variant="soft" 
                            size="icon-sm" 
                            onClick={() => setPageIndex(1)}
                        >1</Button>
                    </>
                )
            } 
            {
                pageIndex - 2 > 1 && totalPages > 4 && (
                    <span className="text-sm pb-2 cursor-default">...</span>
                )
            } 
            {
                pageIndex > totalPages - 1 && totalPages > 3 && (
                    <Button 
                        variant="soft" 
                        size="icon-sm"
                        onClick={() => setPageIndex(pageIndex - 2)}
                    >
                        {pageIndex - 2}
                    </Button>
                )
            }
            {
                pageIndex > 1 && totalPages > 1 && (
                    <Button 
                        variant="soft" 
                        size="icon-sm"
                        onClick={() => setPageIndex(pageIndex - 1)}
                    >
                        {pageIndex - 1}
                    </Button>
                )
            }
            <Button variant="solid" size="icon-sm">
                {pageIndex}
            </Button>    
            {
                pageIndex + 1 < totalPages && totalPages > 1 && (
                    <Button 
                        variant="soft" 
                        size="icon-sm" 
                        onClick={() => setPageIndex(pageIndex + 1)}
                    >
                        {pageIndex + 1}
                    </Button>
                )
            }
            {
                pageIndex < 2 && totalPages > 3 && (
                    <Button 
                        variant="soft" 
                        size="icon-sm" 
                        onClick={() => setPageIndex(pageIndex + 2)}
                    >
                        {pageIndex + 2}
                    </Button>
                )
            }
            {
                pageIndex + 2 < totalPages && totalPages > 4 && (
                    <span className="text-sm pb-2 cursor-default">...</span>
                )
            }
            {
                pageIndex < totalPages && (
                    <>
                        <Button 
                            variant="soft" 
                            size="icon-sm" 
                            onClick={() => setPageIndex(totalPages)}
                        >
                            {totalPages}
                        </Button>
                    </>
                )
            }
            <Button 
                variant="soft"
                size="icon-sm"
                disabled={pageIndex >= totalPages}
                onClick={() => setPageIndex(pageIndex + 1)}
            >
                <ChevronRightIcon />
            </Button>
                
        </div>
    )
}