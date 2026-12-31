import type { ApiResult } from "@/lib/api/result";
import { apiFail } from "@/lib/api/result";
import type { CustomerListQuery, CustomersList } from "@/types/Customer";
import type { CompanyListColumnsData } from "@/types/Company";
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

    const [searchQuery, setSearchQuery] = useState("");
    const mountRef = useRef(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [customers, setCustomers] = useState<CustomersList>(initialCustomers);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

    const [listColumns, setListColumns] = useState<CompanyListColumnsData>(initialColumnFields);

    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedRows, setSelectedRows] = useState<string[]>([]);
    const handleSelectionChange = useCallback((selectedRows: string[]) => {
        setSelectedRows(selectedRows);
    }, []);

    const resetCounter = useRef(0);
    const [scrollResetKey, setScrollResetKey] = useState("");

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
        setScrollResetKey(`${searchParams.search}-${resetCounter.current}`);

        setSelectedRows([]);
        setSearchParams(prev => ({
            ...prev,
            pageIndex: 1,
        }));
    }, [searchParams.search]);

    useEffect(() => {
        setErrorMessage(null);
        setLoadMoreError(null);

        setScrollResetKey(`${searchQuery}-${resetCounter.current}`);
        setSearchParams((prev) => {
            if(prev.search === searchQuery) {
                return prev;
            }
            return {
                ...prev,
                search: searchQuery,
                pageIndex: 1,
            };
        });
    }, [searchQuery]);
    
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
        scrollResetKey
    }
}