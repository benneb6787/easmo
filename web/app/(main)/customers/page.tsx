import Breadcrumb from "@/components/layout/Breadcrumb";
import { getBreadcrumb } from "@/lib/navigation/breadcrumb";
import CustomerList from "./_components/CustomerList";
import { Suspense } from "react";
import { loadAppSessionFromApi } from "@/lib/auth/app-session";

import { getCustomers } from "@/lib/api/customer";
import { mapCustomerList } from "@/lib/map/customers";
import { type CustomersList } from "@/types/Customer";

import { getCompanyListColumns } from "@/lib/api/company";
import { mapCompanyListColumns } from "@/lib/map/company";
import { emptyCompanyListColumns, type CompanyListColumnsData } from "@/types/Company";

import CustomerError from "./_components/CustomerError";
import CustomerSkeleton from "./_components/CustomerSkeleton";

export default function CustomersPage() {
    const breadcrumb = getBreadcrumb("customers");
    
    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Breadcrumb breadcrumb={breadcrumb} />
            <Suspense fallback={<CustomerSkeleton message="고객 목록 화면으로 이동 중입니다." />}>
                <Customers />
            </Suspense>
        </div>
    );
}

async function Customers(): Promise<React.ReactNode> {
    const session = await loadAppSessionFromApi();
    if(!session.session) {
        return <></>;
    }
    
    const result = await getCustomers({
        search: "",
        pageIndex: 1,
        pageSize: 100,
    });

    let initialCustomers: CustomersList;
    if(result.ok) {
        initialCustomers = mapCustomerList(result.data);
    } else {
        const { errorCode, errorMessage } = result;

        return (
            <CustomerError message={errorMessage} />
        )
    }

    const companyListColumnsResult = await getCompanyListColumns();
    let companyListColumns: CompanyListColumnsData;
    if(companyListColumnsResult.ok) {
        companyListColumns = mapCompanyListColumns(companyListColumnsResult.data);
    } else {
        companyListColumns = emptyCompanyListColumns();
    }

    return (
        <CustomerList 
            key={session.session.workspaceInfo.id}
            initialCustomers={initialCustomers} 
            columnFields={companyListColumns}
        />
    );
}