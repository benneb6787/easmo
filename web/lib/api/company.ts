import { requestApi } from "./request";
import type { ApiResult } from "./result";
import type { ListColumnField, ListColumnFieldOption, CompanyListColumnsData, CompanyListColumnsUpdatePayload } from "@/types/Company";

function parseListColumnField(raw: unknown): ListColumnField | null {
    if (typeof raw !== "object" || raw === null) {
        return null;
    }
    const o = raw as Record<string, unknown>;
    if (
        typeof o.fieldKey !== "string" ||
        typeof o.label !== "string" ||
        typeof o.dataType !== "string" ||
        typeof o.storageKind !== "string" ||
        typeof o.segmentable !== "boolean" ||
        typeof o.isFixed !== "boolean" ||
        (o.listSortOrder !== null && typeof o.listSortOrder !== "number") ||
        (o.options !== null && !Array.isArray(o.options))
    ) {
        return null;
    }

    let options: ListColumnFieldOption[] | null = null;
    if (Array.isArray(o.options)) {
        const parsed: ListColumnFieldOption[] = [];
        for (const item of o.options) {
            if (
                typeof item === "object" && 
                item !== null && 
                typeof (item as ListColumnFieldOption).code === "string" && 
                typeof (item as ListColumnFieldOption).label === "string"
            ) {
                parsed.push(item as ListColumnFieldOption);
            }
        }
        options = parsed;
    }
    return {
        fieldKey: o.fieldKey,
        label: o.label,
        dataType: o.dataType,
        storageKind: o.storageKind,
        segmentable: o.segmentable,
        listSortOrder: o.listSortOrder as number | null,
        isFixed: o.isFixed,
        options,
    };
}

function parseCompanyListColumnsPayload(json: unknown): CompanyListColumnsData | null {
    if (typeof json !== "object" || json === null) {
        return null;
    }

    const data = (json as { data?: unknown }).data;
    if (typeof data !== "object" || data === null) {
        return null;
    }

    const d = data as Record<string, unknown>;
    if (
        !Array.isArray(d.fields) ||
        typeof d.maxListColumns !== "number" ||
        typeof d.selectedListColumnCount !== "number"
    ) {
        return null;
    }

    const fields: ListColumnField[] = [];
    for (const item of d.fields) {
        const parsed = parseListColumnField(item);
        if (parsed !== null) {
            fields.push(parsed);
        }
    }
    return {
        maxListColumns: d.maxListColumns,
        selectedListColumnCount: d.selectedListColumnCount,
        fields,
    };
}

export async function getCompanyListColumns(): Promise<ApiResult<CompanyListColumnsData>> {
    const apiErrorCode = {
        INVALID_RESPONSE: {
            errorCode: "40000001",
            errorMessage: "목록 컬럼 설정을 불러오지 못했습니다.",
        },
    };
    return requestApi(
        "/company/list-columns", 
        undefined, 
        parseCompanyListColumnsPayload,
        apiErrorCode
    );
}

export async function postCompanyListColumns(payload: CompanyListColumnsUpdatePayload): Promise<ApiResult<CompanyListColumnsData>> {
    return requestApi(
        "/company/list-columns", 
        {
            method: "PUT",
            body: JSON.stringify(payload),
        },
        parseCompanyListColumnsPayload
    );
}