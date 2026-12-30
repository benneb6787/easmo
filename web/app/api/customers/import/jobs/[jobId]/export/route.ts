import { NextRequest, NextResponse } from "next/server";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";
import { postCustomerImportValidationErrorsExport } from "@/lib/api/customer-import";

export async function POST(request: NextRequest) {
    const jobId = request.nextUrl.pathname.split("/").at(-2) ?? "";

    if (!jobId) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await postCustomerImportValidationErrorsExport(jobId);

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(result.data));
}