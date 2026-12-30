import { NextRequest, NextResponse } from "next/server";
import { getCustomerImportPreviewRows } from "@/lib/api/customer-import";
import { mapImportPreviewRowsList } from "@/lib/map/customers";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ jobId: string }> },
) {
    const { jobId } = await params;
    const sp = request.nextUrl.searchParams;
    const pageIndex = Number(sp.get("pageIndex") ?? "1");
    const pageSize = Number(sp.get("pageSize") ?? "100");

    if (!jobId) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    if (
        !Number.isInteger(pageIndex) || pageIndex < 1
        || !Number.isInteger(pageSize) || pageSize < 1
    ) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await getCustomerImportPreviewRows(
        jobId,
        pageIndex,
        pageSize,
        { signal: request.signal },
    );

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(mapImportPreviewRowsList(result.data)));
}