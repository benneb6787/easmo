import type { CustomerDetailResult, CustomersListResult } from "@/lib/api/customer";
import type {
    CreateImportJobResult,
    ImportJobColumnsResult,
    ImportPreviewRowsResult,
} from "@/lib/api/customer-import";
import type {
    CustomerInfo,
    CustomersList,
    CustomerImportJob,
    CustomerImportJobColumns,
    ImportPreviewRowsList,
    SaveImportMapping,
} from "@/types/Customer";

export function mapCustomerList(data: CustomersListResult): CustomersList {
    return {
        columns: data.columns.map((column) => ({
            fieldKey: column.fieldKey,
            label: column.label,
            dataType: column.dataType,
        })),
        rows: data.rows.map((row) => ({ ...row })),
        totalCount: data.totalCount,
        hasNextPage: data.hasNextPage,
    };
}

export function mapCustomerInfo(data: CustomerDetailResult): CustomerInfo {
    return data;
}

export function mapCustomerImportJob(data: CreateImportJobResult): CustomerImportJob {
    return data;
}

export function mapCustomerImportJobColumns(data: ImportJobColumnsResult): CustomerImportJobColumns {
    return data;
}

export function mapImportPreviewRowsList(data: ImportPreviewRowsResult): ImportPreviewRowsList {
    return {
        columns: data.columns.map((column) => ({
            fieldKey: column.fieldKey,
            label: column.label,
            dataType: column.dataType,
        })),
        rows: data.rows.map((row) => ({
            id: row.id,
            rowIndex: row.rowIndex ?? "",
            identifier: row.identifier ?? "",
            outcome: row.outcome ?? "",
            errorMessage: row.errorMessage ?? "",
        })),
        totalCount: data.totalCount,
        hasNextPage: data.hasNextPage,
    };
}
