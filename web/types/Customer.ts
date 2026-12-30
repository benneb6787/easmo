import type { FileUploadResult } from "./Files";

export type CustomerListQuery = {
    search: string;
    pageIndex: number;
    pageSize: number;
};

export type CustomerListColumn = {
    fieldKey: string;
    label: string;
    dataType: string;
};

export type CustomerRow = {
    id: string;
} & Record<string, string>;

export type CustomersList = {
    columns: CustomerListColumn[];
    rows: CustomerRow[];
    totalCount: number;
    hasNextPage: boolean;
};

export type CustomerInfo = {
    id: string;
} & Record<string, string>;

export type CustomerDeleteResult = {
    skippedIds: string[];
    deletedIds: string[];
};

export type CustomsFileUploadResult = FileUploadResult & {
    csvDelimiter?: string;
};

export type CustomerImportJob = {
    jobId: string;
    status: string;
    fileName: string;
    dataRowCount: number;
    columnCount: number;
    expiresAt: string;
};

export type CustomerImportJobColumn = {
    columnIndex: number;
    header: string;
};

export type CustomerImportJobColumns = {
    columns: CustomerImportJobColumn[];
};

export type SaveImportMapping = {
    saved: boolean;
    columnMappingCount: number;
};

export type ImportPreviewSummary = {
    total: number;
    newCount: number;
    duplicateCount: number;
    errorCount: number;
};

export type ImportPreviewRow = {
    id: string;
    rowIndex: string;
    identifier: string;
    outcome: string;
    errorMessage: string;
};

export type ImportPreviewRowsList = {
    columns: CustomerListColumn[];
    rows: ImportPreviewRow[];
    totalCount: number;
    hasNextPage: boolean;
};

export type ImportExecuteResult = {
    createdCount: number;
    updatedCount: number;
    skippedCount: number;
    failedCount: number;
};

export type ImportValidationErrorsExportResult = {
    errorCount: number;
    errorReportFileName: string | null;
};

export function emptyImportPreviewRowsList(): ImportPreviewRowsList {
    return {
        columns: [],
        rows: [],
        totalCount: 0,
        hasNextPage: false,
    };
}

export function emptyCustomersList(): CustomersList {
    return {
        columns: [],
        rows: [],
        totalCount: 0,
        hasNextPage: false,
    };
}

export function emptyCustomerInfo(): CustomerInfo {
    return {
        id: "",
    };
}