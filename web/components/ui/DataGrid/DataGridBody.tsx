import type { DataGridColumn, DataGridSelection, DataGridRenderingMode, DataGridNavigation } from "@/types/DataGrid";
import DataGridStandardWrapper from "./DataGridStandardWrapper";
import DataGridVirtualWrapper from "./DataGridVirtualWrapper";
import { useDataGridVirtualViewport } from "./useDataGridViewport";
import ScrollArea from "@/components/ui/ScrollArea";
import { useState, useEffect, useRef, useCallback } from "react";
import Spinner from "@/components/ui/Spinner";
import Button from "@/components/ui/Button";

type DataGridBodyProps<T> = {
    dataSource: T[];
    columns: DataGridColumn<T>[];
    gridTemplateColumns: string;
    noDataText?: string;
    keyExpr: keyof T;
    isLoading?: boolean;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
    renderingMode?: DataGridRenderingMode;
    navigation?: DataGridNavigation;
    onSelectionChange?: (selectedRowKeys: string[]) => void;
}

export type DataGridBodyRowListProps<T> = {
    columns:DataGridColumn<T>[];
    gridTemplateColumns: string;
    keyExpr: keyof T;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
    selectedRowKeys: string[];
    navigation?: DataGridNavigation;
    _onSelectionChange?: (selectedRow: T) => void;
}

export default function DataGridBody<T>({ 
    dataSource, 
    columns,
    gridTemplateColumns,
    noDataText,
    keyExpr,
    isLoading,
    showColumnLines,
    selection,
    renderingMode,
    navigation,
    onSelectionChange,
}: DataGridBodyProps<T>) {
    const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
    const isLoadingRef = useRef(false);

    const handleSelectionChange = (selectedRow: T) => {
        const selectedKey = selectedRow[keyExpr] as string;
        if (selection?.mode === "single") {
            if (!selectedRowKeys.includes(selectedKey)) {
                setSelectedRowKeys([selectedKey]);
            }
        } else {
            if (!selectedRowKeys.includes(selectedKey)) {
                setSelectedRowKeys([...selectedRowKeys, selectedKey]);
            } else {
                setSelectedRowKeys(selectedRowKeys.filter((row) => row !== selectedKey));
            }
        }
    }

    const { mode, loading, hasNextPage, onLoadMore, loadMoreError } = navigation?.mode === "infinite" ? navigation : {};
    const handleLoadMore = useCallback(async () => {    
        if(mode !== "infinite") return;
        if(isLoading || loading || !hasNextPage) return;
        if(loadMoreError) return;
        if(isLoadingRef.current) return;
        isLoadingRef.current = true;

        try {
            await onLoadMore?.();
        } catch (error) {
            console.error(error);
        } finally {
            isLoadingRef.current = false;
        }
    }, [isLoading, mode, loading, hasNextPage, loadMoreError, onLoadMore])

    const getScrollResetKey = useCallback(() => {
        if(navigation?.mode === "pagination") {
            return navigation.pageIndex;
        } else if(navigation?.mode === "infinite") {
            return navigation.scrollResetKey ?? 0;
        }
        return 0;
    }, [navigation]);
    
    const { scrollAreaRef, sentinelRef, onScroll, scrollTop, viewportHeight } = useDataGridVirtualViewport<T>({
        enabled: renderingMode === "virtual",
        scrollResetKey: getScrollResetKey(),
        handleLoadMore: handleLoadMore
    })

    useEffect(() => {
        onSelectionChange?.(selectedRowKeys);
    }, [selectedRowKeys]);

    useEffect(() => {
        if(selection?.mode === "none") {
            setSelectedRowKeys([]);
        }
    }, [selection?.mode]);

    const rowsProps: DataGridBodyRowListProps<T> = {
        columns,
        gridTemplateColumns,
        keyExpr,
        showColumnLines,
        selection,
        selectedRowKeys,
        navigation,
        _onSelectionChange: handleSelectionChange
    }
    
    return (
        <div className="datagrid-body-scroll min-h-0 min-w-0 flex-1">
            <ScrollArea 
                scrollbars="vertical" 
                className="h-full min-h-0 min-w-0"
                ref={scrollAreaRef}
                onScroll={onScroll}
            >
                {
                    isLoading && dataSource.length === 0 ? (
                        <div className={[
                            "datagrid-body-loading",
                            "flex min-h-full w-full items-center justify-center",
                        ].join(" ")}>
                            <Spinner />
                        </div>
                    ) : (
                        dataSource.length === 0 ? (
                            <div
                                className={[
                                    "datagrid-body datagrid-body-empty",
                                    "flex min-h-full w-full items-center justify-center",
                                    "text-sm cursor-default",
                                ].join(" ")}
                            >
                                {noDataText}
                            </div>
                        ) : (
                            <div className={[
                                "datagrid-body",
                                "flex flex-col min-h-0 min-w-full",
                            ].join(" ")}>
                                {
                                    isLoading && (
                                        <div className={[
                                            "datagrid-body-loading-overlay",
                                            "absolute inset-0 z-10 flex items-center justify-center bg-background/50",
                                        ].join(" ")}>
                                            <Spinner />
                                        </div>
                                    )
                                }
                                {
                                    renderingMode === "standard" ? (
                                        <DataGridStandardWrapper
                                            dataSource={dataSource}
                                            {...rowsProps}
                                        />
                                    ) : (
                                        <DataGridVirtualWrapper
                                            dataSource={dataSource}
                                            scrollTop={scrollTop}
                                            viewportHeight={viewportHeight}
                                            {...rowsProps}
                                        />
                                    )
                                }
                                {
                                    navigation?.mode === "infinite" && navigation?.loadMoreError && (
                                        <div className="flex flex-col shrink-0 flex-wrap items-center justify-center gap-2 p-2">
                                            <p className="cursor-default text-medium">{navigation?.loadMoreError}</p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                intent="secondary"
                                                size="sm"
                                                onClick={navigation?.onRetryLoadMore}
                                            >
                                                재요청
                                            </Button>
                                        </div>
                                    )
                                }
                                {
                                    navigation?.mode === "infinite" && navigation?.loading && (
                                        <div className={[
                                            "datagrid-body-loading",
                                            "flex items-center justify-center p-2",
                                        ].join(" ")}>
                                            <Spinner />
                                        </div>
                                    )
                                }
                                {
                                    navigation?.mode === "infinite" && (
                                        <div className="datagrid-body-sentinel" ref={sentinelRef} />
                                    )
                                }
                            </div>
                        )
                    )
                }
                
            </ScrollArea>
        </div>
    );
}