import Breadcrumb from "@/components/layout/Breadcrumb";
import { getBreadcrumb } from "@/lib/navigation/breadcrumb";
import { Suspense } from "react";
import UploadForm from "./_components/UploadForm";
import { getCompanyListColumns } from "@/lib/api/company";
import { CompanyListColumnsData, emptyCompanyListColumns } from "@/types/Company";
import { mapCompanyListColumns } from "@/lib/map/company";

export default function UploadPage() {
    const breadcrumb = getBreadcrumb("customers-upload");

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Breadcrumb breadcrumb={breadcrumb} />
            <Suspense fallback={null}>
                <UploadWrapper />
            </Suspense>
        </div>
    );
}

export async function UploadWrapper(): Promise<React.ReactNode> {
    const companyListColumnsResult = await getCompanyListColumns();
    let companyListColumns: CompanyListColumnsData;
    if(companyListColumnsResult.ok) {
        companyListColumns = mapCompanyListColumns(companyListColumnsResult.data);
    } else {
        companyListColumns = emptyCompanyListColumns();
    }


    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden gap-2">
            <UploadForm 
                companyListColumns={companyListColumns}
            />
        </div>
    )
}