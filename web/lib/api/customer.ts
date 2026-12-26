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

export type CustomerWriteBody = Record<string, string | null>;

export async function createCustomer(
    body: CustomerWriteBody,
    options?: RequestInit,
): Promise<ApiResult<CustomerDetailResult>> {
    return requestApi(
        "/customers",
        {
            method: "POST",
            body: JSON.stringify(body),
            ...options,
        },
        parseCustomerDetail,
    );
}

export async function patchCustomer(
    customerId: string,
    body: CustomerWriteBody,
    options?: RequestInit,
): Promise<ApiResult<CustomerDetailResult>> {
    const trimmed = customerId.trim();
    return requestApi(
        `/customers/${encodeURIComponent(trimmed)}`,
        {
            method: "PATCH",
            body: JSON.stringify(body),
            ...options,
        },
        parseCustomerDetail,
    );
}

export type CustomerDeleteResult = {
    deletedIds: string[];
    skippedIds: string[];
};

type CustomerDeleteApiPayload = {
    data: CustomerDeleteResult;
};

function parseCustomerDelete(json: unknown): CustomerDeleteResult | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }
    const payload = json as CustomerDeleteApiPayload;
    const data = payload.data;
    if (
        typeof data !== "object"
        || data === null
        || !Array.isArray(data.deletedIds)
        || !Array.isArray(data.skippedIds)
        || !data.deletedIds.every((id) => typeof id === "string")
        || !data.skippedIds.every((id) => typeof id === "string")
    ) {
        return null;
    }
    return data;
}

export async function deleteCustomers(
    ids: string[],
    options?: RequestInit,
): Promise<ApiResult<CustomerDeleteResult>> {
    return requestApi(
        "/customers",
        {
            method: "DELETE",
            body: JSON.stringify({ ids }),
            ...options,
        },
        parseCustomerDelete,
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