import type { DataGridColumn } from "@/types/DataGrid";

export type DataGridHeaderCellProps<T> = {
    column: DataGridColumn<T>;
    showColumnLines?: boolean;
}

export default function DataGridHeaderCell<T>({ 
    column, 
    showColumnLines
}: DataGridHeaderCellProps<T>) {
    return (
        <div 
            className={[
                "datagrid-header-column",
                "truncate p-2 cursor-default min-w-0",
                showColumnLines ? "border-r border-border" : "",
            ].join(" ")}
        >
            {column.caption}
        </div>
    )
}