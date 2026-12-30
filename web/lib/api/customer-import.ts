import { requestApi } from "./request";
import type { ApiResult } from "./result";

export type CreateImportJobBody = {
    storedFileName: string;
    originalFileName?: string;
    csvDelimiter?: string;
};

export type CreateImportJobResult = {
    jobId: string;
    status: string;
    fileName: string;
    dataRowCount: number;
    columnCount: number;
    expiresAt: string;
};

type CreateImportJobPayload = { data: CreateImportJobResult };

function parseCreateImportJob(json: unknown): CreateImportJobResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const data = (json as CreateImportJobPayload).data;
    if (
        typeof data?.jobId !== "string" ||
        typeof data.status !== "string" ||
        typeof data.fileName !== "string" ||
        typeof data.dataRowCount !== "number" ||
        typeof data.columnCount !== "number" ||
        typeof data.expiresAt !== "string"
    ) {
        return null;
    }
    return data;
}

export async function postCustomerImportJob(
    body: CreateImportJobBody,
    options?: RequestInit,
): Promise<ApiResult<CreateImportJobResult>> {
    return requestApi(
        "/customers/import/jobs",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            ...options,
        },
        parseCreateImportJob,
    );
}

export type ImportJobColumn = {
    columnIndex: number;
    header: string;
};

export type ImportJobColumnsResult = {
    columns: ImportJobColumn[];
};

export async function getCustomerImportJobColumns(
    jobId: string,
    options?: RequestInit,
): Promise<ApiResult<ImportJobColumnsResult>> {
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/columns`,
        { method: "GET", ...options },
        (json) => {
            if (typeof json !== "object" || json === null) {
                return null;
            }
            const columns = (json as { data?: { columns?: unknown } }).data
                ?.columns;
            if (!Array.isArray(columns)) {
                return null;
            }
            for (const c of columns) {
                if (
                    typeof c !== "object" ||
                    c === null ||
                    typeof (c as ImportJobColumn).columnIndex !== "number" ||
                    typeof (c as ImportJobColumn).header !== "string"
                ) {
                    return null;
                }
            }
            return { columns: columns as ImportJobColumn[] };
        },
    );
}

export type ImportColumnMapping = {
    columnIndex: number;
    fieldKey: string;
};

export type SaveImportMappingBody = {
    columnMappings: ImportColumnMapping[];
};

export async function postCustomerImportMapping(
    jobId: string,
    body: SaveImportMappingBody,
    options?: RequestInit,
): Promise<ApiResult<{ saved: boolean; columnMappingCount: number }>> {
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/mapping`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            ...options,
        },
        (json) => {
            if (typeof json !== "object" || json === null) {
                return null;
            }
            const data = (json as { data?: { saved?: boolean; columnMappingCount?: number } })
                .data;
            if (
                typeof data?.saved !== "boolean" ||
                typeof data.columnMappingCount !== "number"
            ) {
                return null;
            }
            return { saved: data.saved, columnMappingCount: data.columnMappingCount };
        },
    );
}

export type ImportPreviewSummaryResult = {
    total: number;
    newCount: number;
    duplicateCount: number;
    errorCount: number;
};

function parseImportPreviewSummary(json: unknown): ImportPreviewSummaryResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const data = (json as { data?: ImportPreviewSummaryResult }).data;
    if (
        !data ||
        typeof data.total !== "number" ||
        typeof data.newCount !== "number" ||
        typeof data.duplicateCount !== "number" ||
        typeof data.errorCount !== "number"
    ) {
        return null;
    }
    return data;
}

export async function getCustomerImportPreviewSummary(
    jobId: string,
    options?: RequestInit,
): Promise<ApiResult<ImportPreviewSummaryResult>> {
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/preview/summary`,
        { method: "GET", ...options },
        parseImportPreviewSummary,
    );
}

type ImportPreviewRowsColumnDto = {
    fieldKey: string;
    label: string;
    dataType: string;
};

type ImportPreviewRowsRowDto = {
    id: string;
} & Record<string, string>;

export type ImportPreviewRowsResult = {
    columns: ImportPreviewRowsColumnDto[];
    rows: ImportPreviewRowsRowDto[];
    totalCount: number;
    hasNextPage: boolean;
};

type ImportPreviewRowsPayload = {
    data: {
        columns: ImportPreviewRowsColumnDto[];
        rows: ImportPreviewRowsRowDto[];
    };
    meta: {
        pageIndex: number;
        pageSize: number;
        total: number;
        hasNextPage: boolean;
    };
};

function parseImportPreviewRows(json: unknown): ImportPreviewRowsResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const payload = json as ImportPreviewRowsPayload;
    if (
        !Array.isArray(payload.data?.columns) ||
        !Array.isArray(payload.data?.rows) ||
        typeof payload.meta?.total !== "number" ||
        typeof payload.meta?.hasNextPage !== "boolean"
    ) {
        return null;
    }
    return {
        columns: payload.data.columns,
        rows: payload.data.rows,
        totalCount: payload.meta.total,
        hasNextPage: payload.meta.hasNextPage,
    };
}

export async function getCustomerImportPreviewRows(
    jobId: string,
    pageIndex: number,
    pageSize: number,
    options?: RequestInit,
): Promise<ApiResult<ImportPreviewRowsResult>> {
    const search = new URLSearchParams({
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
    });
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/preview/rows?${search.toString()}`,
        { method: "GET", ...options },
        parseImportPreviewRows,
    );
}

export type ImportValidationErrorsExportResult = {
    errorCount: number;
    errorReportFileName: string | null;
};

export async function postCustomerImportValidationErrorsExport(
    jobId: string,
    options?: RequestInit,
): Promise<ApiResult<ImportValidationErrorsExportResult>> {
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/validation-errors/export`,
        { method: "POST", ...options },
        (json) => {
            if (typeof json !== "object" || json === null) {
                return null;
            }
            const data = (json as { data?: ImportValidationErrorsExportResult }).data;
            if (
                !data ||
                typeof data.errorCount !== "number" ||
                (data.errorReportFileName !== null &&
                    typeof data.errorReportFileName !== "string")
            ) {
                return null;
            }
            return data;
        },
    );
}

export type ImportExecuteResult = {
    createdCount: number;
    updatedCount: number;
    skippedCount: number;
    failedCount: number;
};

export async function postCustomerImportExecute(
    jobId: string,
    duplicateHandling: "UPDATE" | "SKIP",
    options?: RequestInit,
): Promise<ApiResult<ImportExecuteResult>> {
    return requestApi(
        `/customers/import/jobs/${encodeURIComponent(jobId)}/execute`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ duplicateHandling }),
            ...options,
        },
        (json) => {
            if (typeof json !== "object" || json === null) {
                return null;
            }
            const data = (json as { data?: ImportExecuteResult }).data;
            if (
                !data ||
                typeof data.createdCount !== "number" ||
                typeof data.updatedCount !== "number" ||
                typeof data.skippedCount !== "number" ||
                typeof data.failedCount !== "number"
            ) {
                return null;
            }
            return data;
        },
    );
}