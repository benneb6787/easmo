import DataGrid from "@/components/ui/DataGrid/DataGrid";
import type { CustomerListColumn, CustomerListQuery, CustomerRow, CustomersList } from "@/types/Customer";
import type { DataGridColumn } from "@/types/DataGrid";
import type { CompanyListColumnsData, ListColumnField } from "@/types/Company";
import { formatNumber, formatPhoneNumber } from "@/utils/number";
import Link from "next/link";
import { useMemo } from "react";

function getDataGridColumns({
    columns,
    fieldMap,
    isDeleting,
}: {
    columns: CustomerListColumn[];
    fieldMap: Record<string, ListColumnField>;
    isDeleting: boolean;
}): DataGridColumn<CustomerRow>[] {
    const customColumns = columns.map((column) => {
        const field = fieldMap[column.fieldKey];
        if(field?.isFixed) {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    return (
                        isDeleting ? 
                        <div>{row[fieldKey]}</div> :
                        <div className="hover:underline">
                            <Link href={`/customers/${row.id}`}>{row[fieldKey]}</Link>
                        </div>
                    );
                },
            }
        } else if(field?.dataType === "NUMBER") {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                align: "right",
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    const value = row[fieldKey] === "" ? "-" : formatNumber(row[fieldKey]);
                    return <div className="text-right">{value}</div>;
                },
            }
        } else if(field?.storageKind === "CONSENT") {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                align: "left",
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    if(row[fieldKey] === "동의") {
                        return <span className="bg-badge text-badge-foreground font-bold rounded-md px-2 py-1 text-xs">{row[fieldKey]}</span>;
                    } else if (row[fieldKey] === "미동의") {
                        return <span className="bg-muted text-muted-foreground font-bold rounded-md px-2 py-1 text-xs">{row[fieldKey]}</span>;
                    } else {
                        return
                    }
                    
                },
            }
        } else if(field?.fieldKey === "phone") {
            return {
                dataField: column.fieldKey as keyof CustomerRow,
                caption: column.label,
                minWidth: 120,
                cellTemplate: (fieldKey: keyof CustomerRow, row: CustomerRow) => {
                    const value = row[fieldKey] === "" ? "" : formatPhoneNumber(row[fieldKey]);
                    return <span>{value}</span>;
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
    isDeleting: boolean;
    onSelectionChange: (selectedRows: string[]) => void;
    scrollResetKey: string;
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
    isDeleting,
    onSelectionChange,
    scrollResetKey
}: CustomerTableProps) {
    const fieldMap = useMemo(() => {
        return listColumns.fields.reduce((acc, field) => {
            acc[field.fieldKey] = field;
            return acc;
        }, {} as Record<string, ListColumnField>);
    }, [listColumns.fields]);
    const columns = useMemo(() => 
        getDataGridColumns({ columns: customers?.columns ?? [], fieldMap: fieldMap, isDeleting }), 
        [customers?.columns, fieldMap, isDeleting],
    );
    
    const dataSource: CustomerRow[] = customers?.rows ?? [];
    return (
        <>
            <DataGrid
                dataSource={dataSource}
                columns={columns}
                keyExpr="id"
                renderingMode="virtual"
                showColumnLines={true}
                noDataText={errorMessage ?? "데이터가 없습니다."}
                isLoading={isLoading}
                selection={{
                    mode: isDeleting ? "multiple" : "none",
                }}
                onSelectionChange={onSelectionChange}
                navigation={{
                    mode: "infinite",
                    loading: isLoadingMore,
                    pageIndex: searchParams.pageIndex,
                    pageSize: searchParams.pageSize,
                    hasNextPage: customers?.hasNextPage ?? false,
                    loadMoreError: loadMoreError,
                    scrollResetKey: scrollResetKey,
                    onLoadMore: loadMore,
                    onRetryLoadMore: retryLoadMore,
                    
                }}
            />
        </>
    )
}