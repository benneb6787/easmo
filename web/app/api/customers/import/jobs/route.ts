import { NextRequest, NextResponse } from "next/server";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";
import { postCustomerImportJob, CreateImportJobBody } from "@/lib/api/customer-import";
import { mapCustomerImportJob } from "@/lib/map/customers";

export async function POST(request: NextRequest) {
    let body: CreateImportJobBody;
    try {
        body = await request.json();
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }
    
    const result = await postCustomerImportJob(body);
    if (!result.ok) {
        return NextResponse.json(result);
    }

    return NextResponse.json(apiOk(mapCustomerImportJob(result.data)), { status: 201 });
}