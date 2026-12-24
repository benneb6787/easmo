"use client";
import { Text, Flex, Checkbox } from "@radix-ui/themes";
import { useState, useEffect, useCallback, useMemo } from "react";
import ScrollArea from "@/components/ui/ScrollArea";
import "@/components/ui/List.css";
import TextBox from "@/components/ui/TextBox";

type ListItem = {
    code: string;
    value: string;
}

type ListProps = {
    items: Array<ListItem>;
    width?: string;
    height?: string;
    placeholder?: string;
    selectionMode?: "single" | "multiple";
    selectedCodes?: string[];
    disabled?: boolean;
    onChange?: (codes: string[]) => void;
    className?: string;
}

export default function List({
    items, 
    width,
    height,
    placeholder,
    selectionMode = "single", 
    selectedCodes, 
    disabled, 
    onChange,
    className,
}: ListProps) {
    const [search, setSearch] = useState<string>("");
    const [selCodes, setSelCodes] = useState<string[]>(selectedCodes ?? []);
    const handleItemClick = useCallback((code: string) => {
        if (selectionMode === "single") {
            setSelCodes([code]);
        } else {
            setSelCodes(prev => {
                if(prev.includes(code)) {
                    return prev.filter(c => c !== code);
                } else {
                    return [...prev, code];
                }
            });
        }   
        
    }, [selCodes, selectionMode]);

    const filteredItems = useMemo(() => {
        return items.filter(item => item.value.toLowerCase().includes(search.toLowerCase()));
    }, [items, search]);

    useEffect(() => {
        onChange?.(selCodes);     
    }, [selCodes]);

    return (
        <div 
            className={[
                "list flex flex-col gap-2 border-1 border bg-sub-background rounded-md p-2", 
                className
            ].join(" ")}
            style={{
                width: width ? `${width}` : "100%",
                height: height ? `${height}` : "100%",
            }}
        >
            <TextBox type="search" placeholder={placeholder} value={search} onChange={(e) => setSearch(e.target.value)} />
            <ScrollArea className="border-b border rounded-md">
                {   
                    filteredItems.length === 0 ? (
                        <div className="flex justify-center items-center h-full text-sm cursor-default">검색 결과가 없습니다.</div>
                    ) : (
                        filteredItems.map((item, idx) => (
                            <div 
                                key={item.code}
                                className={[
                                    "flex flex-col gap-2 border-b last:border-b-0 border-sub-foreground p-2 ",
                                    selCodes.includes(item.code) ? "bg-background" : ""
                                ].join(" ")}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleItemClick(item.code);
                                }}
                            >
                                <Text as="label" size="2" 
                                    className={[
                                        "cursor-pointer",
                                    ].join(" ")}>
                                    {
                                        selectionMode === "multiple" ? (
                                            <Flex gap="2">
                                                <Checkbox 
                                                    checked={selCodes.includes(item.code)} 
                                                    disabled={disabled} 
                                                    className="cursor-pointer"
                                                />
                                                {item.value}
                                            </Flex>
                                        ) : (
                                            item.value
                                        )
                                    }
                                </Text>
                            </div>
                        ))
                    )
                }
            </ScrollArea>
        </div>
    );
}