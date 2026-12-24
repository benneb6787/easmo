import type { CompanyListColumnsData } from "@/types/Company";
export function mapCompanyListColumns(data: CompanyListColumnsData): CompanyListColumnsData {
    return {
        maxListColumns: data.maxListColumns,
        selectedListColumnCount: data.selectedListColumnCount,
        fields: data.fields.map((field) => ({
            fieldKey: field.fieldKey,
            label: field.label,
            dataType: field.dataType,
            storageKind: field.storageKind,
            segmentable: field.segmentable,
            listSortOrder: field.listSortOrder,
            isFixed: field.isFixed,
            options: field.options,
        })),
    };
}