"use client";

import type { CompanyListColumnsData, ListColumnField, CompanyListColumnsUpdatePayload } from "@/types/Company";
import { countSelectedListColumns, getSortOrderedFields, getSelectalbeFields } from "@/types/Company";
import { Columns3CogIcon, ArrowUpIcon, ArrowDownIcon, XIcon } from "lucide-react";
import Popover from "@/components/ui/Popover";
import ScrollArea from "@/components/ui/ScrollArea";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";
import Separator from "@/components/ui/Separator";
import { useToast } from "@/context/ToastContext";
import { useState, useEffect, useRef, useMemo } from "react";
import { ApiResult } from "@/lib/api/result";

type SettingColumnContextProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    listColumns: CompanyListColumnsData;
    onListColumnsChange: (listColumns: CompanyListColumnsData) => void;
    onRefreshCustomers: () => void;
}

export default function SettingColumnContext({
    open,
    onOpenChange,
    listColumns,
    onListColumnsChange,
    onRefreshCustomers,
}: SettingColumnContextProps) {
    const [fieldsList, setFieldsList] = useState<ListColumnField[]>([...listColumns.fields]);
    const [isApplying, setIsApplying] = useState(false);
    const prevOpenRef = useRef(open);
    const { addToast } = useToast();

    const visibleListFields = getSortOrderedFields(fieldsList);
    const movableFieldsList = fieldsList.filter((field) => field.listSortOrder === null);
    const selectedListColumnCount = countSelectedListColumns(fieldsList);
    
    const handleCheckedChange = (fieldKey: string, checked: boolean) => {
        if(checked) {
            setFieldsList((prev) => {
                const orders = prev
                    .map((field) => field.listSortOrder)
                    .filter((order): order is number => order !== null);
                const nextOrder = (orders.length > 0 ? Math.max(...orders) : -1) + 1;
                return prev.map((field) =>
                    field.fieldKey === fieldKey
                        ? { ...field, listSortOrder: nextOrder }
                        : field,
                );
            });
        } else {
            setFieldsList((prev) => {
                const target = prev.find((field) => field.fieldKey === fieldKey);
                if (!target || target.isFixed || target.listSortOrder == null) return prev;
                const currentSortOrder = target.listSortOrder;

                return prev.map((field) => {
                    if(field.fieldKey === fieldKey) {
                        return { ...field, listSortOrder: null };
                    }
                    if(field.listSortOrder && field.listSortOrder > currentSortOrder) {
                        return { ...field, listSortOrder: field.listSortOrder - 1 };
                    }
                    return field;
                })
            });
        }
    }

    const handleMoveUp = (fieldKey: string) => {
        setFieldsList((prev) => {
            const currentSortOrder = prev.find(field => field.fieldKey === fieldKey)?.listSortOrder || 0;
            if(currentSortOrder === 0) return prev;

            const prevField = prev.find(field => field.listSortOrder === currentSortOrder - 1);

            return prev.map(field => field.fieldKey === fieldKey ? 
                { ...field, listSortOrder: currentSortOrder - 1 } : 
                field.fieldKey === prevField?.fieldKey ? 
                    { ...prevField, listSortOrder: currentSortOrder } : 
                    field
            );
        });
    }
    const handleMoveDown = (fieldKey: string) => {
        setFieldsList((prev) => {
            const currentSortOrder = prev.find(field => field.fieldKey === fieldKey)?.listSortOrder || 0;
            const lastSortOrder = getSortOrderedFields(prev).at(-1)?.listSortOrder || 0;
            if(currentSortOrder === lastSortOrder) return prev;

            const nextField = prev.find(field => field.listSortOrder === currentSortOrder + 1);

            return prev.map(field => field.fieldKey === fieldKey ? 
                { ...field, listSortOrder: currentSortOrder + 1 } : 
                field.fieldKey === nextField?.fieldKey ? 
                    { ...nextField, listSortOrder: currentSortOrder } : 
                    field
            );
        });
    }

    const handleUpdateColumnFields = async () => {
        if(isApplying) return;
        
        const updateFields: CompanyListColumnsUpdatePayload = {
            fieldKeys: getSelectalbeFields(fieldsList).map(field => field.fieldKey),
        }

        const comparedFields: string[] = getSelectalbeFields(listColumns.fields).map(field => field.fieldKey);

        if(updateFields.fieldKeys.join("\0") === comparedFields.join("\0")) {
            onOpenChange(false);
            return;
        }

        try {
            setIsApplying(true);
            const response = await fetch("/api/company", {
                method: "POST",
                body: JSON.stringify(updateFields),
            });
            const result = await response.json() as ApiResult<CompanyListColumnsData>;

            if(result.ok) {
                const data = result.data;
                addToast({
                    message: "컬럼 설정이 적용되었습니다.",
                    type: "success",
                });

                setFieldsList(data.fields);
                onListColumnsChange(data);
                onRefreshCustomers();
                onOpenChange(false);
            } else {
                addToast({
                    message: result.errorMessage,
                    type: "error",
                });
            }
        } catch (error) {
            console.error(error);
            addToast({
                message: "컬럼 설정 적용에 실패했습니다.",
                type: "error",
            });
        } finally {
            setIsApplying(false);
        }
    }

    useEffect(() => {
        const wasOpen = prevOpenRef.current;
        prevOpenRef.current = open;
        if(!wasOpen && open) {
            setFieldsList(listColumns.fields);
        }
    }, [open, listColumns.fields]);
    
    const lastSortOrderedField = useMemo(() => getSortOrderedFields(fieldsList).at(-1), [fieldsList]);
    return (
        <Popover
            width="300px"
            open={open}
            onOpenChange={onOpenChange} 
            tooltip="컬럼 설정"
            content={
                open ? (
                    <div className="flex flex-col gap-2 max-h-[560px] p-2">
                        <div className="flex items-center gap-2 cursor-default">
                            <span className="font-bold">컬럼 설정</span>
                            <span className="text-sm text-foreground">
                                ({selectedListColumnCount} / {listColumns.maxListColumns})
                            </span>
                        </div>
                        <Separator />
                        <div className="flex flex-col max-h-[160px]">
                            <ScrollArea className="h-full">
                                <div className="flex flex-col gap-2 pl-2 pr-4">
                                    {
                                        visibleListFields.map((field) => (
                                            <div key={field.fieldKey} className="flex items-center gap-2 text-sm">
                                                <div className={[
                                                    "flex items-center justify-center w-6 h-6 bg-secondary text-secondary-foreground border rounded-md",
                                                ].join(' ')}>
                                                    {!field.isFixed ? field.listSortOrder : '-'}
                                                </div>
                                                <div className="flex-1 text-foreground cursor-default">{field.label}</div>
                                                <div className="flex items-center gap-1">
                                                    {
                                                        !field.isFixed && (
                                                            <>
                                                                <Button 
                                                                    aria-label="위로 이동"
                                                                    variant="soft" 
                                                                    intent="secondary" 
                                                                    size="icon-xs"
                                                                    disabled={field.listSortOrder === 1 || isApplying}
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        handleMoveUp(field.fieldKey)
                                                                    }}
                                                                >
                                                                    <ArrowUpIcon />
                                                                </Button>
                                                                <Button 
                                                                    aria-label="아래로 이동"
                                                                    variant="soft" 
                                                                    intent="secondary" 
                                                                    size="icon-xs"
                                                                    disabled={field.listSortOrder === lastSortOrderedField?.listSortOrder || isApplying}
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        handleMoveDown(field.fieldKey)
                                                                    }}
                                                                >
                                                                    <ArrowDownIcon />
                                                                </Button>
                                                                <Button 
                                                                    aria-label="삭제"
                                                                    variant="soft" 
                                                                    intent="destructive" 
                                                                    size="icon-xs"
                                                                    disabled={isApplying}
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        handleCheckedChange(field.fieldKey, false)
                                                                    }}
                                                                >
                                                                    <XIcon />
                                                                </Button>
                                                            </>
                                                        )
                                                    }
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </ScrollArea>
                        </div>
                        <Separator />
                        <div className="flex flex-col gap-2 h-[160px]">
                            <ScrollArea className="h-full">
                            <div className="flex flex-col gap-2 px-2">
                            {
                                movableFieldsList.map((field) => (
                                    <div key={field.fieldKey} className="flex items-center gap-2 pr-2">
                                        <div className="flex-1 text-foreground text-sm cursor-default">{field.label}</div>
                                        <Switch 
                                            defaultChecked={false} 
                                            disabled={selectedListColumnCount >= listColumns.maxListColumns}
                                            onCheckedChange={() => handleCheckedChange(field.fieldKey, true)} 
                                        />
                                    </div>
                                ))
                            }
                            </div>
                            </ScrollArea>
                        </div>
                        
                        <Separator />
                        <div className="flex justify-end">
                            <Button 
                                variant="solid" 
                                intent="primary" 
                                size="sm"
                                disabled={isApplying}
                                onClick={handleUpdateColumnFields}
                            >
                                적용
                            </Button>
                        </div>
                    </div>
                ) : null
            }
        >
            <Button
                aria-label="컬럼 설정"
                variant="outline"
                size="icon-sm"
            >
                <Columns3CogIcon />
            </Button>
        </Popover>
    )
}