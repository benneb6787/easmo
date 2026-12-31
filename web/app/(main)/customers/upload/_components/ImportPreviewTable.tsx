import DataGrid from "@/components/ui/DataGrid/DataGrid";
import type { ImportPreviewRow, ImportPreviewRowsList } from "@/types/Customer";
import type { DataGridColumn } from "@/types/DataGrid";
import { useMemo } from "react";

type ImportPreviewTableProps = {
    rowsList: ImportPreviewRowsList;
    searchParams: { pageIndex: number; pageSize: number };
    isLoading: boolean;
    isLoadingMore: boolean;
    loadMoreError: string | null;
    errorMessage: string | null;
    scrollResetKey: number;
    loadMore: () => void;
    retryLoadMore: () => void;
};

function getDataGridColumns(
    columns: ImportPreviewRowsList["columns"],
): DataGridColumn<ImportPreviewRow>[] {
    return columns.map((column) => ({
        dataField: column.fieldKey as keyof ImportPreviewRow,
        caption: column.label,
        width: column.fieldKey === "rowIndex" ? 60 : column.fieldKey === "outcome" ? 120 : 0,
        align: column.fieldKey === "rowIndex" ? "center" : "left",
    }));
}

export default function ImportPreviewTable({
    rowsList,
    searchParams,
    isLoading,
    isLoadingMore,
    loadMoreError,
    errorMessage,
    scrollResetKey,
    loadMore,
    retryLoadMore,
}: ImportPreviewTableProps) {
    const columns = useMemo(() => getDataGridColumns(rowsList.columns), [rowsList.columns]);
    return (
        <div className="flex min-h-[240px] flex-1 flex-col">
            <DataGrid
                dataSource={rowsList.rows}
                columns={columns}
                keyExpr="id"
                renderingMode="virtual"
                showColumnLines={true}
                noDataText={errorMessage ?? "표시할 결과가 없습니다."}
                isLoading={isLoading}
                navigation={{
                    mode: "infinite",
                    loading: isLoadingMore,
                    pageIndex: searchParams.pageIndex,
                    pageSize: searchParams.pageSize,
                    hasNextPage: rowsList.hasNextPage,
                    loadMoreError,
                    scrollResetKey,
                    onLoadMore: loadMore,
                    onRetryLoadMore: retryLoadMore,
                }}
            />
        </div>
    );
}