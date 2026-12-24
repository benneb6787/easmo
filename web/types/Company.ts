export type ListColumnField = {
    fieldKey: string;
    label: string;
    dataType: string;
    storageKind: string;
    segmentable: boolean;
    listSortOrder: number | null;
    isFixed: boolean;
    options: ListColumnFieldOption[] | null;
};

export type ListColumnFieldOption = {
    code: string;
    label: string;
};

export type CompanyListColumnsData = {
    maxListColumns: number;
    selectedListColumnCount: number;
    fields: ListColumnField[];
};

export const countSelectedListColumns = (fields: ListColumnField[]): number => {
    return fields.filter((field) => field.listSortOrder !== null && !field.isFixed).length;
}

export const getSortOrderedFields = (fields: ListColumnField[]): ListColumnField[] => {
    return fields.filter((field) => field.listSortOrder !== null)
                .sort((a, b) => (a.listSortOrder || 0) - (b.listSortOrder || 0));
}

export const getSelectalbeFields = (fields: ListColumnField[]): ListColumnField[] => {
    return fields.filter((field) => field.listSortOrder !== null && !field.isFixed)
                .sort((a, b) => (a.listSortOrder || 0) - (b.listSortOrder || 0));
}


export type CompanyListColumnsUpdatePayload = {
    fieldKeys: string[];
}

export const emptyCompanyListColumns = (): CompanyListColumnsData => {
    return {
        maxListColumns: 0,
        selectedListColumnCount: 0,
        fields: [],
    };
}
