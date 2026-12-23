export type DataGridColumn<T> = {
    dataField: keyof T;
    caption: string;
    width?: number;
    minWidth?: number;
    align?: "left" | "center" | "right";
    sortable?: boolean;
    filter?: {
        enabled: boolean;
        type: "text" | "number" | "date" | "select";
    }
    cellTemplate?: (fieldKey: keyof T, row: T) => void;
}

export type DataGridSelection = {
    mode: "none" | "single" | "multiple";
}

export type DataGridRenderingMode = "standard" | "virtual";
export type DataGridNavigation = { mode: "none" } | DataGridPageProps | DataGridInfiniteProps;
export type DataGridNavigationMode = DataGridNavigation["mode"];

type DataGridPageProps = {
    mode: "pagination";
    pageIndex: number;
    pageSize: number;
    totalCount: number;
    onChangePage?: (pageIndex: number) => void;
}

type DataGridInfiniteProps = {
    mode: "infinite";
    pageIndex: number;
    pageSize: number;
    hasNextPage: boolean;
    loading?: boolean;
    loadMoreError?: string | null;
    scrollResetKey?: string | number;
    onLoadMore?: () => void;
    onRetryLoadMore?: () => void;
}

type DataGridSortState<T> = {
    field: keyof T;
    direction: "asc" | "desc";
}

type DateGridFilterState<T> = {
    field: keyof T;
    operator: string;
    value: string;
}

export const getColumnStyle = <T,>(columns: DataGridColumn<T>[], selection?: DataGridSelection) => {
    let columnStyles = columns.map((column) => {
        if (column.width) {
            return `${column.width}px`;
        }
        return `minmax(${column.minWidth ?? 100}px, 1fr)`;
    }).join(" ");

    if (selection?.mode === "multiple") {
        columnStyles = `48px ${columnStyles}`;
    }

    return columnStyles;
};

export type ColumnStyle<T> = {
    key: keyof T;
    style: React.CSSProperties;
}

