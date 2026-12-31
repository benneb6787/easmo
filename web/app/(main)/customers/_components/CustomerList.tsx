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
        setSearchQuery,
        isLoading, 
        isLoadingMore, 
        loadMoreError, 
        loadMore, 
        retryLoadMore, 
        errorMessage,
        searchParams,
        listColumns,
        setListColumns,
        isDeleting,
        setIsDeleting,
        selectedRows,
        handleSelectionChange,
        refreshCustomers,
        scrollResetKey,
    } = useCustomerList(initialCustomers, columnFields);
    
    
    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 gap-2">
            <CustomerToolbar
                totalCount={customers.totalCount}
                listColumns={listColumns}
                isDeleting={isDeleting}
                selectedRows={selectedRows}
                onSearchQueryChange={setSearchQuery}
                onListColumnsChange={setListColumns}
                onDeleteCustomers={setIsDeleting}
                onRefreshCustomers={refreshCustomers}
            />
            <CustomerTable 
                customers={customers} 
                listColumns={listColumns}
                searchParams={searchParams}
                isLoading={isLoading}
                isLoadingMore={isLoadingMore}
                loadMoreError={loadMoreError}
                loadMore={loadMore} 
                retryLoadMore={retryLoadMore}
                errorMessage={errorMessage}
                isDeleting={isDeleting}
                onSelectionChange={handleSelectionChange}
                scrollResetKey={scrollResetKey}
            />
        </div>
    )
}