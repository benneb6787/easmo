const DEFAULT_ROW_HEIGHT = 41;
const DEFAULT_OVERSCAN_COUNT = 15;

export type DataGridViewportSlice<T> = {
    visibleRows: T[];
    topHeight: number;
    bottomHeight: number;
    start: number;
    end: number;
}

export type calcDataGridViewportProps<T> = {
    dataSource: T[], 
    scrollTop: number, 
    viewportHeight: number
    rowHeight?: number;
    overscanCount?: number;
}

export const calcDataGridViewport = <T,>({
    dataSource, 
    scrollTop, 
    viewportHeight,
    rowHeight,
    overscanCount
}: calcDataGridViewportProps<T>): DataGridViewportSlice<T> => {
    const ROW_HEIGHT = rowHeight ?? DEFAULT_ROW_HEIGHT;
    const OVERSCAN_COUNT = overscanCount ?? DEFAULT_OVERSCAN_COUNT;
    const VIEWPORT_HEIGHT = viewportHeight ?? 0;

    const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
    const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT);
    const start = viewportHeight > 0 
        ? Math.max(0, startIndex - OVERSCAN_COUNT) 
        : 0;
    const end = viewportHeight > 0 
        ? Math.min(dataSource.length, startIndex + visibleCount + OVERSCAN_COUNT) 
        : 0;
    
    const visibleRows = dataSource.slice(start, end);
    const topHeight = start * ROW_HEIGHT;
    const bottomHeight = (dataSource.length - end) * ROW_HEIGHT;
    
    return {
        visibleRows,
        topHeight,
        bottomHeight,
        start,
        end
    }
}
