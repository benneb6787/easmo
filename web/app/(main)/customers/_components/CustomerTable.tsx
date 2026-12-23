import DataGrid from "@/components/ui/DataGrid/DataGrid";
import type { CustomerListColumn, CustomerListQuery, CustomerRow, CustomersList } from "@/types/Customer";
import type { DataGridColumn } from "@/types/DataGrid";

function getDataGridColumns(columns: CustomerListColumn[]): DataGridColumn<CustomerRow>[] {
    return columns.map((column) => ({
        dataField: column.fieldKey as keyof CustomerRow,
        caption: column.label,
        minWidth: 120,
    }));
}

type CustomerTableProps = {
    customers: CustomersList | undefined;
    searchParams: CustomerListQuery;
    isLoading: boolean;
    isLoadingMore: boolean;
    loadMoreError: string | null;
    loadMore: () => void;
    retryLoadMore: () => void;
    errorMessage: string | null;
}

export default function CustomerTable({ 
    customers, 
    searchParams,
    isLoading,
    isLoadingMore,
    loadMoreError,
    loadMore,
    retryLoadMore,
    errorMessage,
}: CustomerTableProps) {
    const columns = getDataGridColumns(customers?.columns ?? []);
    const dataSource: CustomerRow[] = customers?.rows ?? [];

    return (
        <>
            <DataGrid
                dataSource={dataSource}
                columns={columns}
                keyExpr="id"
                renderingMode="standard"
                noDataText={errorMessage ?? "데이터가 없습니다."}
                isLoading={isLoading}
                navigation={{
                    mode: "infinite",
                    loading: isLoadingMore,
                    pageIndex: searchParams.pageIndex,
                    pageSize: searchParams.pageSize,
                    hasNextPage: customers?.hasNextPage ?? false,
                    loadMoreError: loadMoreError,
                    scrollResetKey: searchParams.search,
                    onLoadMore: loadMore,
                    onRetryLoadMore: retryLoadMore,
                    
                }}
            />
        </>
    )
}