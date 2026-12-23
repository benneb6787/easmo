import type { DataGridBodyRowListProps } from "./DataGridBody";
import DataGridBodyRow from "./DataGridBodyRow";
import { calcDataGridViewport } from "@/components/ui/DataGrid/calcDataGridViewport";

type DataGridVirtualWrapperProps<T> = DataGridBodyRowListProps<T> & {
    dataSource: T[];
    scrollTop: number;
    viewportHeight: number;
}

export default function DataGridVirtualWrapper<T>({
    dataSource,
    columns,
    gridTemplateColumns,
    keyExpr,
    showColumnLines,
    selection,
    selectedRowKeys,
    navigation,
    scrollTop,
    viewportHeight,
    _onSelectionChange
}: DataGridVirtualWrapperProps<T>) {
    const { visibleRows, topHeight, bottomHeight } = calcDataGridViewport({
        dataSource,
        scrollTop,
        viewportHeight
    });

    return (
        <>
            <div 
                className="datagrid-body-row datagrid-body-row-top-spacer"
                style={{ height: topHeight }}
            ></div>
            {
                visibleRows.map((row) => (
                    <DataGridBodyRow 
                        key={row[keyExpr] as string} 
                        row={row} 
                        columns={columns} 
                        gridTemplateColumns={gridTemplateColumns} 
                        rowKey={keyExpr} 
                        showColumnLines={showColumnLines}
                        selection={selection}
                        _isSelected={selectedRowKeys.includes(row[keyExpr] as string)}
                        _onSelectionChange={_onSelectionChange}
                    />
                ))
            }
            <div 
                className="datagrid-body-row datagrid-body-row-bottom-spacer"
                style={{ height: bottomHeight }}
            ></div>
        </>
    )
}