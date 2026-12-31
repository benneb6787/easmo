import Breadcrumb from "@/components/layout/Breadcrumb";
import { getBreadcrumb } from "@/lib/navigation/breadcrumb";
import { Suspense } from "react";

import { getCompanyListColumns } from "@/lib/api/company";
import { CompanyListColumnsData, emptyCompanyListColumns } from "@/types/Company";
import { mapCompanyListColumns } from "@/lib/map/company";
import { emptyCustomerInfo } from "@/types/Customer";

import NewCustomer from "./_components/NewCustomer";
import CustomerSkeleton from "../_components/CustomerSkeleton";

export default async function NewCustomerPage() {
    const breadcrumb = getBreadcrumb("customers-new");

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Breadcrumb breadcrumb={breadcrumb} />
            <Suspense fallback={<CustomerSkeleton message="고객 추가 화면으로 이동 중입니다." />}>
                <NewCustomerWrapper />
            </Suspense>
        </div>
    );
}

export async function NewCustomerWrapper(): Promise<React.ReactNode> {
    const companyListColumnsResult = await getCompanyListColumns();
    let companyListColumns: CompanyListColumnsData;
    if(companyListColumnsResult.ok) {
        companyListColumns = mapCompanyListColumns(companyListColumnsResult.data);
    } else {
        companyListColumns = emptyCompanyListColumns();
    }

    const customer = emptyCustomerInfo();
    
    return (
        <NewCustomer 
            companyListColumns={companyListColumns} 
            customer={customer} 
        />
    );
}