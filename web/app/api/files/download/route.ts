import { NextResponse } from "next/server";
import { proxyFileDownload } from "@/lib/api/files";
import { apiFail, ClientErrorCode } from "@/lib/api/result";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("fileName");
    const downloadAs = searchParams.get("downloadAs");
    const deleteAfter = searchParams.get("deleteAfter") === "true";

    if (!fileName || !downloadAs) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await proxyFileDownload({
        fileName,
        downloadAs,
        deleteAfter,
    });

    if (!result.ok) {
        return NextResponse.json(
            apiFail(result.errorMessage, result.errorCode),
            { status: result.httpStatus },
        );
    }

    const headers = new Headers();
    const contentType = result.response.headers.get("Content-Type");
    const contentDisposition = result.response.headers.get("Content-Disposition");
    if (contentType) {
        headers.set("Content-Type", contentType);
    }
    if (contentDisposition) {
        headers.set("Content-Disposition", contentDisposition);
    }

    return new NextResponse(result.response.body, {
        status: result.response.status,
        headers,
    });
}