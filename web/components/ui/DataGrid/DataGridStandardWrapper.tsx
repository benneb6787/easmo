import type { DataGridBodyRowListProps } from "./DataGridBody";
import DataGridBodyRow from "./DataGridBodyRow";

type DataGridStandardWrapperProps<T> = DataGridBodyRowListProps<T> & {
    dataSource: T[]
}

export default function DataGridStandardWrapper<T>({
    dataSource,
    columns,
    gridTemplateColumns,
    keyExpr,
    showColumnLines,
    selection,
    selectedRowKeys,
    navigation,
    _onSelectionChange
}: DataGridStandardWrapperProps<T>) {

    return (
        <>
            {
                
                dataSource.map((row) => (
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
            
        </>
    )
}