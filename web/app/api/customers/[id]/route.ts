import { NextRequest, NextResponse } from "next/server";
import { getCustomer } from "@/lib/api/customer";
import { mapCustomerInfo } from "@/lib/map/customers";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";

export async function GET(
    request: NextRequest, 
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    if (!id) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(
            apiFail(errorMessage, errorCode),
            { status: 400 },
        );
    }

    const result = await getCustomer(id);

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(mapCustomerInfo(result.data)));
}