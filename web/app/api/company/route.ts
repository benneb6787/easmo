import { NextRequest, NextResponse } from "next/server";
import { ClientErrorCode } from "@/lib/api/result";
import { apiFail, apiOk } from "@/lib/api/result";
import { postCompanyListColumns } from "@/lib/api/company";
import type { CompanyListColumnsUpdatePayload } from "@/types/Company";

export async function POST(request: NextRequest) {
    let body: CompanyListColumnsUpdatePayload;
    try {
        body = await request.json();
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    if (!("fieldKeys" in body) || typeof body.fieldKeys !== "object" || body.fieldKeys === null || !Array.isArray(body.fieldKeys)) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }
    
    const response = await postCompanyListColumns(body as CompanyListColumnsUpdatePayload);
    if (response.ok) {
        return NextResponse.json(apiOk(response.data));
    }
    return NextResponse.json(apiFail(response.errorMessage, response.errorCode), { status: 500 });
}