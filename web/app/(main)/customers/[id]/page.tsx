import Breadcrumb from "@/components/layout/Breadcrumb";
import { getBreadcrumb } from "@/lib/navigation/breadcrumb";
import { Suspense } from "react";

import { getCompanyListColumns } from "@/lib/api/company";
import { mapCompanyListColumns } from "@/lib/map/company";
import { emptyCompanyListColumns, CompanyListColumnsData } from "@/types/Company";
import { getCustomer } from "@/lib/api/customer";
import { mapCustomerInfo } from "@/lib/map/customers";
import { CustomerInfo } from "@/types/Customer";
import CustomerDetail from "./_components/CustomerDetail";

import CustomerError from "../_components/CustomerError";
import { notFound } from "next/navigation";
import CustomerSkeleton from "../_components/CustomerSkeleton";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const breadcrumb = getBreadcrumb("customers-profile", { id });

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Breadcrumb breadcrumb={breadcrumb} />
            <Suspense fallback={<CustomerSkeleton message="상세 화면으로 이동 중입니다." />}>
                <CustomerDetailWrapper id={id} />
            </Suspense>
        </div>
    );
}

export async function CustomerDetailWrapper({ id }: { id: string }): Promise<React.ReactNode> {
    const companyListColumnsResult = await getCompanyListColumns();
    let companyListColumns: CompanyListColumnsData;
    if(companyListColumnsResult.ok) {
        companyListColumns = mapCompanyListColumns(companyListColumnsResult.data);
    } else {
        companyListColumns = emptyCompanyListColumns();
    }
    
    const customerResult = await getCustomer(id);
    let customer: CustomerInfo;
    if(customerResult.ok) {
        customer = mapCustomerInfo(customerResult.data);
    } else {
        const { errorCode, errorMessage } = customerResult;

        if(errorCode === "44000002") {
            notFound();
        }
        return (
            <CustomerError message={errorMessage} />
        )
    }

    return (
        <CustomerDetail 
            companyListColumns={companyListColumns} 
            customer={customer} 
        />
    );
}