export type ListColumnField = {
    fieldKey: string;
    label: string;
    dataType: string;
    storageKind: string;
    segmentable: boolean;
    listSortOrder: number | null;
    options: ListColumnFieldOption[] | null;
};

export type ListColumnFieldOption = {
    code: string;
    label: string;
};

export type CompanyListColumnsData = {
    maxListColumns: number;
    fields: ListColumnField[];
};

export function emptyCompanyListColumns(): CompanyListColumnsData {
    return {
        maxListColumns: 0,
        fields: [],
    };
}