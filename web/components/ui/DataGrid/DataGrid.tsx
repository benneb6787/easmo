"use client";
import DataGridHeader from "./DataGridHeader";
import DataGridBody from "./DataGridBody";
import ScrollArea from "@/components/ui/ScrollArea";
import Navigation from "@/components/ui/Navigation";
import type { DataGridColumn, DataGridSelection, DataGridRenderingMode, DataGridNavigation } from "@/types/DataGrid";
import { getColumnStyle } from "@/types/DataGrid";
import "./DataGrid.css";

type DataGridProps<T> = {
    dataSource: T[];
    columns: DataGridColumn<T>[];
    noDataText?: string;
    keyExpr: keyof T;
    isLoading?: boolean;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
    renderingMode?: DataGridRenderingMode;
    navigation?: DataGridNavigation;
    onSelectionChange?: (selectedRowKeys: string[]) => void;
}

export default function DataGrid<T>({ 
    dataSource, 
    columns,
    noDataText = "데이터가 없습니다.",
    keyExpr,
    isLoading = false,
    showColumnLines = false,
    selection = { mode: "none" },
    renderingMode = "standard",
    navigation = { mode: "none" },
    onSelectionChange
}: DataGridProps<T>) {
    const gridTemplateColumns = getColumnStyle<T>(columns, selection);
    const handlerChangeIndex = (index: number) => {
        if(navigation?.mode === "pagination") {
            if(navigation.onChangePage) {
                navigation.onChangePage(index);
            }
        }
    }

    return (
        <>
            <div className={[
                "datagrid",
                "flex flex-1 flex-col min-h-0 min-w-0",
                "border border-border border-1 rounded-md bg-sub-background overflow-hidden"
            ].join(" ")}>
                <ScrollArea 
                    scrollbars="horizontal" 
                    className="min-h-0 min-w-0 flex-1"
                >
                    <div className="flex h-full min-h-0 flex-col">
                        <DataGridHeader 
                            columns={columns} 
                            gridTemplateColumns={gridTemplateColumns} 
                            showColumnLines={showColumnLines}
                            selection={selection}
                        />
                        <DataGridBody 
                            dataSource={dataSource} 
                            columns={columns} 
                            noDataText={noDataText}
                            keyExpr={keyExpr} 
                            gridTemplateColumns={gridTemplateColumns}
                            isLoading={isLoading}
                            showColumnLines={showColumnLines}
                            selection={selection}
                            renderingMode={renderingMode}
                            navigation={navigation}
                            onSelectionChange={onSelectionChange}
                        />
                    </div>    
                </ScrollArea>
            </div>
            {
                navigation.mode === "pagination" && (
                    <div className="datagrid-pagination mt-2">
                        <Navigation
                            initialPageIndex={navigation.pageIndex}
                            pageSize={navigation.pageSize}
                            totalCount={navigation.totalCount}
                            alignment="right"
                            onChangeIndex={handlerChangeIndex}
                        />
                    </div>
                )
            }
        </>
    );
}

