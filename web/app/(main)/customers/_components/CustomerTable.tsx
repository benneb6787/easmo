import DataGrid from "@/components/ui/DataGrid/DataGrid";
import type { CustomerListColumn, CustomerListQuery, CustomerRow, CustomersList } from "@/types/Customer";
import type { DataGridColumn } from "@/types/DataGrid";
import type { CompanyListColumnsData, ListColumnField } from "@/types/Company";
import { formatNumber } from "@/utils/number";
import Link from "next/link";

function getDataGridColumns({
    columns,
    fieldList,
}: {
    columns: CustomerListColumn[];
    fieldList: ListColumnField[];
}): DataGridColumn<CustomerRow>[] {
    const customColumns = columns.map((column) => {
        const field = fieldList.find((field) => field.fieldKey === column.fieldKey);
        if(field?.isFixed) {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    return (
                        <div className="hover:underline">
                            <Link href={`/customers/${row.id}`}>{row[fieldKey]}</Link>
                        </div>
                    );
                },
            }
        } else if(field?.dataType === "number") {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                align: "right",
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    return <div className="text-right">{formatNumber(row[fieldKey])}</div>;
                },
            }
        } else {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120
            }
        }
    });

    return customColumns as DataGridColumn<CustomerRow>[];
}

type CustomerTableProps = {
    customers: CustomersList | undefined;
    listColumns: CompanyListColumnsData;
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
    listColumns,
    searchParams,
    isLoading,
    isLoadingMore,
    loadMoreError,
    loadMore,
    retryLoadMore,
    errorMessage,
}: CustomerTableProps) {
    const columns = getDataGridColumns({ columns: customers?.columns ?? [], fieldList: listColumns.fields });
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