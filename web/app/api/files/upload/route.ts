import { NextRequest, NextResponse } from "next/server";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";
import { postFileUpload } from "@/lib/api/files";
import { mapFileUpload } from "@/lib/map/files";

export async function POST(request: NextRequest) {
    let body: FormData;
    try {
        body = await request.formData();
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }
    
    const entry = body.get("file");
    if(!(entry instanceof Blob)) {
        return NextResponse.json(apiFail(ClientErrorCode.INVALID_PARAMS.errorMessage, ClientErrorCode.INVALID_PARAMS.errorCode), { status: 400 });
    }
    
    const originalFileName = entry instanceof File ? entry.name : undefined;
    const result = await postFileUpload(entry, originalFileName);
    if (!result.ok) {
        return NextResponse.json(result);
    }
    
    return NextResponse.json(apiOk(mapFileUpload(result.data)), { status: 201 });
}