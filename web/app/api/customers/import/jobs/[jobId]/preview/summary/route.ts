import { NextRequest, NextResponse } from "next/server";
import { getCustomerImportPreviewSummary } from "@/lib/api/customer-import";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ jobId: string }> },
) {
    const { jobId } = await params;

    if (!jobId) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await getCustomerImportPreviewSummary(jobId, {
        signal: request.signal,
    });

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(result.data));
}