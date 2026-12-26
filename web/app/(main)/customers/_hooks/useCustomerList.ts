import type { ApiResult } from "@/lib/api/result";
import { apiFail } from "@/lib/api/result";
import type { CustomerListQuery, CustomersList } from "@/types/Customer";
import type { CompanyListColumnsData, ListColumnField } from "@/types/Company";
import { useDebounce } from "@/hooks/useDebounce";
import { emptyCustomersList } from "@/types/Customer";
import { useState, useEffect, useCallback, useRef } from "react";

const DEFAULT_PAGE_SIZE = 100;

const fetchCustomers = async (
    searchParams: CustomerListQuery,
    signal: AbortSignal,
): Promise<ApiResult<CustomersList>> => {
    const query = new URLSearchParams({
        pageIndex: String(searchParams.pageIndex),
        pageSize: String(searchParams.pageSize),
    });
    if(searchParams.search !== "") {
        query.set("search", searchParams.search);
    }

    const response = await fetch(
        `/api/customers?${query.toString()}`, 
        { signal: signal }
    );
    const result = await response.json().catch(() => null) as ApiResult<CustomersList>;
    if(result.ok) {
        return result;
    } else {
        return apiFail(result.errorMessage);
    }
};

export const useCustomerList = (
    initialCustomers: CustomersList,
    initialColumnFields: CompanyListColumnsData,
) => {
    const [searchParams, setSearchParams] = useState({
        search: "",
        pageIndex: 1,
        pageSize: DEFAULT_PAGE_SIZE,
    });

    const [searchKeyword, setSearchKeyword] = useState("");
    const debouncedSearch = useDebounce(searchKeyword, 300);
    
    const mountRef = useRef(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [customers, setCustomers] = useState<CustomersList>(initialCustomers);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

    const [listColumns, setListColumns] = useState<CompanyListColumnsData>(initialColumnFields);

    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedRows, setSelectedRows] = useState<string[]>([]);
    const handleSelectionChange = (selectedRows: string[]) => {
        setSelectedRows(selectedRows);
    }

    const resetCounter = useRef(0);
    const scrollResetKey = `${searchParams.search}-${resetCounter.current}`;

    const loadMore = useCallback(() => {
        if(!customers.hasNextPage || isLoading || isLoadingMore || loadMoreError) return;

        setIsLoadingMore(true);
        setSearchParams(prev => ({
            ...prev,
            pageIndex: prev.pageIndex + 1,
        }));
    }, [isLoading, isLoadingMore, loadMoreError, customers.hasNextPage]);

    const retryLoadMore = useCallback(() => {
        if(isLoadingMore || searchParams.pageIndex === 1) {
            return;
        }

        setIsLoadingMore(true);
        setLoadMoreError(null);
        setSearchParams(prev => ({...prev}));
    }, [isLoadingMore, searchParams.pageIndex]);

    const refreshCustomers = useCallback(() => {
        resetCounter.current = resetCounter.current + 1;
        setSelectedRows([]);
        setSearchParams(prev => ({
            ...prev,
            pageIndex: 1,
        }));
    }, []);

    useEffect(() => {
        setErrorMessage(null);
        setLoadMoreError(null);
        setSearchParams((prev) => {
            if(prev.search === debouncedSearch) {
                return prev;
            }
            return {
                ...prev,
                search: debouncedSearch,
                pageIndex: 1,
            };
        });
    }, [debouncedSearch]);
    
    useEffect(() => {
        if(!mountRef.current) {
            mountRef.current = true;
            return;
        }

        const controller = new AbortController();
        const isFirstFetch = searchParams.pageIndex === 1;
        if (isFirstFetch) {
            setIsLoading(true);
        }

        const fetchData = async () => {
            try {
                const result = await fetchCustomers(searchParams, controller.signal);

                if(controller.signal.aborted) {
                    return;
                }

                if(result.ok) {
                    if(searchParams.pageIndex === 1) {
                        setCustomers(result.data);
                        setErrorMessage(null);
                    } else {
                        setCustomers(prev => ({
                            ...prev,
                            rows: [...(prev.rows), ...(result.data.rows)],
                            totalCount: result.data.totalCount,
                            hasNextPage: result.data.hasNextPage,
                        }));
                        setLoadMoreError(null);
                    }
                } else {
                    if(searchParams.pageIndex === 1) {
                        setErrorMessage(result.errorMessage);
                        setCustomers(emptyCustomersList());
                    } else {
                        setLoadMoreError(result.errorMessage);
                    }
                }
                
            } catch(error) {
                if(controller.signal.aborted || 
                    (error instanceof DOMException && error.name === "AbortError")
                ) {
                    return;
                }
                if(searchParams.pageIndex === 1) {
                    setErrorMessage("데이터를 불러오지 못했습니다.");
                } else {
                    setLoadMoreError("데이터를 불러오지 못했습니다.");
                }
            } finally {
                if (isFirstFetch) {
                    setIsLoading(false);
                } else {
                    setIsLoadingMore(false);
                }
            }
        };
        fetchData();

        return () => {
            controller.abort();
        };
    }, [searchParams]);
    
    useEffect(() => {
        setListColumns(initialColumnFields);
    }, [initialColumnFields]);

    return {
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
        listColumns,
        setListColumns,
        isDeleting,
        setIsDeleting,
        selectedRows,
        handleSelectionChange,
        refreshCustomers,
        scrollResetKey
    }
}