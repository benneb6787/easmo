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