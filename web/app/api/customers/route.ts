import { NextRequest, NextResponse } from "next/server";
import { createCustomer, deleteCustomers, getCustomers } from "@/lib/api/customer";
import { mapCustomerList, mapCustomerInfo } from "@/lib/map/customers";
import { apiFail, apiOk, ClientErrorCode } from "@/lib/api/result";

export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;
    const search = sp.get("search") ?? "";
    const pageIndex = Number(sp.get("pageIndex") ?? "1");
    const pageSize = Number(sp.get("pageSize") ?? "100");

    if (!Number.isInteger(pageIndex) || pageIndex < 1 
        || !Number.isInteger(pageSize) || pageSize < 1
    ) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(
            apiFail(errorMessage, errorCode),
            { status: 400 },
        );
    }

    const result = await getCustomers(
        { search, pageIndex, pageSize },
        { signal: request.signal },
    );

    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(mapCustomerList(result.data)));
}

export async function POST(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const result = await createCustomer(body as Record<string, string | null>);
    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(mapCustomerInfo(result.data)), { status: 201 });
}

export async function DELETE(request: NextRequest) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    if (
        typeof body !== "object"
        || body === null
        || Array.isArray(body)
        || !Array.isArray((body as { ids?: unknown }).ids)
    ) {
        const { errorCode, errorMessage } = ClientErrorCode.INVALID_PARAMS;
        return NextResponse.json(apiFail(errorMessage, errorCode), { status: 400 });
    }

    const ids = (body as { ids: string[] }).ids;
    const result = await deleteCustomers(ids);
    if (!result.ok) {
        return NextResponse.json(result);
    }
    return NextResponse.json(apiOk(result.data));
}