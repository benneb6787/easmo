import type { DataGridColumn, DataGridSelection } from "@/types/DataGrid";
import DataGridHeaderCell from "./DataGridColumn";

type DataGridHeaderProps<T> = {
    columns: DataGridColumn<T>[];
    gridTemplateColumns: string;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
}

export default function DataGridHeader<T>({ 
    columns,
    gridTemplateColumns,
    showColumnLines,
    selection
}: DataGridHeaderProps<T>) {
    return (
        <div 
            className={[
                "datagrid-header",
                "sticky top-0 z-10 grid items-center min-w-0 font-bold shrink-0",
                "border-b-2 border-border rounded-t-md"
            ].join(" ")}
            style={{ gridTemplateColumns: gridTemplateColumns }}
        >
            {
                selection?.mode === "multiple" && (
                    <div className={[
                        "datagrid-header-column",
                        "flex items-center justify-center h-full",
                        showColumnLines ? "border-r border-border" : "",
                    ].join(" ")}></div>
                )
            }
            
            {
                columns.map((column) => (
                    <DataGridHeaderCell 
                        key={column.dataField.toString()} 
                        column={column} 
                        showColumnLines={showColumnLines} 
                    />
                ))
            }
        </div>
    );
}