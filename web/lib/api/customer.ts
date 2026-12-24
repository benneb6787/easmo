import type { CustomerListQuery } from "@/types/Customer";
import { requestApi } from "./request";
import type { ApiResult } from "./result";

type CustomerColumnDto = {
    fieldKey: string;
    label: string;
    dataType: string;
};

type CustomerListRowDto = {
    id: string;
} & Record<string, string>;

export type CustomersListResult = {
    columns: CustomerColumnDto[];
    rows: CustomerListRowDto[];
    totalCount: number;
    hasNextPage: boolean;
};

type CustomersApiPayload = {
    data: {
        columns: CustomerColumnDto[];
        rows: CustomerListRowDto[];
    };
    meta: {
        pageIndex: number;
        pageSize: number;
        total: number;
        hasNextPage: boolean;
    };
};

function parseCustomersList(json: unknown): CustomersListResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const payload = json as CustomersApiPayload;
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

export type CustomerDetailResult = {
    id: string;
} & Record<string, string>;

type CustomerDetailApiPayload = {
    data: CustomerDetailResult;
};

function parseCustomerDetail(json: unknown): CustomerDetailResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const payload = json as CustomerDetailApiPayload;
    const data = payload.data;
    if (typeof data !== "object" || data === null || typeof data.id !== "string") {
        return null;
    }
    return data;
}

export async function getCustomer(
    customerId: string,
    options?: RequestInit,
): Promise<ApiResult<CustomerDetailResult>> {
    const trimmed = customerId.trim();
    return requestApi(
        `/customers/${encodeURIComponent(trimmed)}`,
        options,
        parseCustomerDetail,
    );
}

export async function getCustomers(
    searchParams: CustomerListQuery,
    options?: RequestInit | undefined,
): Promise<ApiResult<CustomersListResult>> {
    const params = new URLSearchParams({
        pageIndex: String(searchParams.pageIndex),
        pageSize: String(searchParams.pageSize),
    });
    if (searchParams.search.trim() !== "") {
        params.set("search", searchParams.search.trim());
    }

    return requestApi(
        `/customers?${params.toString()}`,
        options,
        parseCustomersList,
    );
}