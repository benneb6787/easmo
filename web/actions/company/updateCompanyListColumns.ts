"use server";

import { postCompanyListColumns } from "@/lib/api/company";
import { actionOk, actionFail } from "../auth/result";
import type { CompanyListColumnsUpdatePayload } from "@/types/Company";

export async function updateCompanyListColumns(payload: CompanyListColumnsUpdatePayload) {
    const { fieldKeys } = payload;
    if (!fieldKeys) {
        return actionFail("필드 키 목록이 필요합니다.");
    }

    const response = await postCompanyListColumns(payload);
    if (response.ok) {
        return actionOk(response.data);
    }
    return actionFail(response.errorMessage, response.errorCode);
}