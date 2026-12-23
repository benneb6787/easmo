import type { CustomersListResult } from "@/lib/api/customer";
import type { CustomersList } from "@/types/Customer";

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