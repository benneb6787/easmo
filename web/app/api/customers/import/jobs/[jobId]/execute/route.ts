import { NextRequest, NextResponse } from "next/server";
import { postCustomerImportExecute } from "@/lib/api/customer-import";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";

type ImportExecuteBody = {
    duplicateHandling: "UPDATE" | "SKIP";
}

export async function POST(request: NextRequest) {
    let body: ImportExecuteBody;
    let jobId: string;
    try {
        body = await request.json();
        jobId = request.nextUrl.pathname.split("/").at(-2) ?? "";
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    if (!jobId) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await postCustomerImportExecute(jobId, body.duplicateHandling);

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(result.data));
}
