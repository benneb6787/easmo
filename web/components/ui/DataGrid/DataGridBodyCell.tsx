import type { DataGridColumn, DataGridSelection } from "@/types/DataGrid";
import TruncatedText from "./DataGridTruncatedCell";

type DataGridBodyCellProps<T> = {
    row: T;
    column: DataGridColumn<T>;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
}

export default function DataGridBodyCell<T>({ 
    row, 
    column, 
    showColumnLines,
    selection
}: DataGridBodyCellProps<T>) {

    return (
        <div 
            className={[
                "datagrid-body-cell",
                "truncate p-2 min-w-0 w-full h-full",
                selection?.mode === "none" ? "cursor-default" : "cursor-pointer",
                column.align === "center" ? "text-center" : column.align === "right" ? "text-right" : "text-left",
                showColumnLines ? "border-r border-border" : "",
            ].join(" ")}
        >
            {
                column.cellTemplate ? (
                    column.cellTemplate(column.dataField, row) as React.ReactNode
                ) : (
                    <TruncatedText>
                        {row[column.dataField] as string}
                    </TruncatedText>
                )
            }
        </div>
    )
}