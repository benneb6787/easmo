import type { CustomerDetailResult, CustomersListResult } from "@/lib/api/customer";
import type { CustomerInfo, CustomersList } from "@/types/Customer";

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