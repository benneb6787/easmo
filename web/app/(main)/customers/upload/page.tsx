import Breadcrumb from "@/components/layout/Breadcrumb";
import { getBreadcrumb } from "@/lib/navigation/breadcrumb";
import { Suspense } from "react";
import UploadForm from "./_components/UploadForm";
import { getCompanyListColumns } from "@/lib/api/company";
import { CompanyListColumnsData, emptyCompanyListColumns } from "@/types/Company";
import { mapCompanyListColumns } from "@/lib/map/company";

const stepperInfo = [{
    id: "step1",
    title: "파일 업로드",
    isActive: true,
    isDone: false,
}, {
    id: "step2",
    title: "컬럼 매핑",
    isActive: false,
    isDone: false,
}, {
    id: "step3",
    title: "데이터 검증",
    isActive: false,
    isDone: false,
}, {
    id: "step4",
    title: "적용 결과 확인",
    isActive: false,
    isDone: false,
}]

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
                initialStepperInfo={stepperInfo}
                companyListColumns={companyListColumns}
            />
        </div>
    )
}