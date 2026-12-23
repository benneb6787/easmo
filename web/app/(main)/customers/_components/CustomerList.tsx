"use client";

import type { CompanyListColumnsData } from "@/types/Company";
import CustomerTable from "./CustomerTable";
import CustomerToolbar from "./CustomerToolbar";

import type { CustomersList } from "@/types/Customer";
import { useCustomerList } from "../_hooks/useCustomerList";

type CustomerListProps = {
    initialCustomers: CustomersList;
    columnFields: CompanyListColumnsData;
}

export default function CustomerList({ 
    initialCustomers,
    columnFields
}: CustomerListProps) {
    const { 
        customers, 
        searchKeyword, 
        setSearchKeyword, 
        isLoading, 
        isLoadingMore, 
        loadMoreError, 
        loadMore, 
        retryLoadMore, 
        errorMessage,
        searchParams,
    } = useCustomerList(initialCustomers);

    console.log(columnFields);
    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 gap-2">
            <CustomerToolbar
                totalCount={customers.totalCount}
                searchKeyword={searchKeyword}
                onSearchKeywordChange={setSearchKeyword}
                // fieldPopup={fieldPopup}
            />
            <CustomerTable 
                customers={customers} 
                searchParams={searchParams}
                isLoading={isLoading}
                isLoadingMore={isLoadingMore}
                loadMoreError={loadMoreError}
                loadMore={loadMore} 
                retryLoadMore={retryLoadMore}
                errorMessage={errorMessage}
            />
        </div>
    )
}