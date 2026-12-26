import type { DataGridColumn, DataGridSelection } from "@/types/DataGrid";
import DataGridBodyCell from "./DataGridBodyCell";
import Check from "@/components/ui/Check";
import { useState, useEffect } from "react";

type DataGridBodyRowProps<T> = {
    row: T;
    columns: DataGridColumn<T>[];
    gridTemplateColumns: string;
    rowKey: keyof T;
    showColumnLines?: boolean;
    selection?: DataGridSelection;
    _isSelected?: boolean;
    _onSelectionChange?: (selectedRows: T) => void;
}

export default function DataGridBodyRow<T>({ 
    row, 
    columns, 
    gridTemplateColumns, 
    rowKey, 
    showColumnLines,
    selection,
    _isSelected,
    _onSelectionChange
}: DataGridBodyRowProps<T>) {
    const [isSelected, setIsSelected] = useState<boolean>(_isSelected ?? false);

    useEffect(() => {
        setIsSelected(_isSelected ?? false);
    }, [_isSelected]);

    const handleClick = () => {
        if (selection?.mode === "single" || selection?.mode === "multiple") {
            _onSelectionChange?.(row);
        }
    }

    return (
        <div 
            className={[
                "datagrid-body-row",
                "grid items-center min-w-0",
                "border-b border-border",
                _isSelected ? "bg-primary/40" : "",
                selection?.mode !== "none" ? "cursor-pointer" : "",
                !_isSelected && selection?.mode === "single" ? "hover:bg-primary/20" : "",
                !_isSelected && selection?.mode === "multiple" ? "hover:bg-primary/20" : "",
            ].join(" ")}
            style={{ gridTemplateColumns: gridTemplateColumns }}
            onClick={handleClick}
        >
            {
                selection?.mode === "multiple" && (
                    <div className={[
                        "datagrid-body-cell datagrid-body-cell-checkbox",
                        "flex items-center justify-center h-full",
                        showColumnLines ? "border-r border-border" : "",
                    ].join(" ")}>
                        <Check isChecked={isSelected ?? false} checked={isSelected} />
                    </div>
                )
            }
            {
                columns.map((column) => (
                    <DataGridBodyCell 
                        key={row[rowKey] + column.dataField.toString()} 
                        row={row} 
                        column={column} 
                        showColumnLines={showColumnLines} 
                        selection={selection}
                    />
                ))
            }
        </div>
    )
}