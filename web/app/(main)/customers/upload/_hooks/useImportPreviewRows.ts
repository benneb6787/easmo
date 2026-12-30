import { useCallback, useEffect, useState } from "react";
import type { ApiResult } from "@/lib/api/result";
import type { ImportPreviewRowsList } from "@/types/Customer";
import { emptyImportPreviewRowsList } from "@/types/Customer";
import { useApiFetch } from "@/hooks/useApiFetch";
import type { ApiFetchFunction } from "@/hooks/useApiFetch";

const DEFAULT_PAGE_SIZE = 100;

async function fetchPreviewRows(
    apiFetch: ApiFetchFunction,
    jobId: string,
    pageIndex: number,
    pageSize: number,
    signal: AbortSignal,
): Promise<ApiResult<ImportPreviewRowsList>> {
    const query = new URLSearchParams({
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
    });
    return apiFetch<ImportPreviewRowsList>(
        `/api/customers/import/jobs/${encodeURIComponent(jobId)}/preview/rows?${query.toString()}`,
        { signal },
    );
}

export function useImportPreviewRows(jobId: string | null | undefined) {
    const apiFetch = useApiFetch();
    const [searchParams, setSearchParams] = useState({
        pageIndex: 1,
        pageSize: DEFAULT_PAGE_SIZE,
    });
    const [rowsList, setRowsList] = useState<ImportPreviewRowsList>(emptyImportPreviewRowsList());
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [scrollResetKey, setScrollResetKey] = useState(0);

    useEffect(() => {
        setSearchParams({ pageIndex: 1, pageSize: DEFAULT_PAGE_SIZE });
        setRowsList(emptyImportPreviewRowsList());
        setLoadMoreError(null);
        setErrorMessage(null);
        setScrollResetKey((key) => key + 1);
    }, [jobId]);

    useEffect(() => {
        if (!jobId) {
            return;
        }

        const controller = new AbortController();
        const { signal } = controller;
        const isFirstFetch = searchParams.pageIndex === 1;
        
        if (isFirstFetch) {
            setIsLoading(true);
        } else {
            setIsLoadingMore(true);
        }

        (async () => {
            try {
                const result = await fetchPreviewRows(
                    apiFetch,
                    jobId,
                    searchParams.pageIndex,
                    searchParams.pageSize,
                    signal,
                );

                if (signal.aborted) {
                    return;
                }

                if (result.ok) {
                    if (searchParams.pageIndex === 1) {
                        setRowsList(result.data);
                        setErrorMessage(null);
                    } else {
                        setRowsList((prev) => ({
                            ...result.data,
                            rows: [...prev.rows, ...result.data.rows],
                        }));
                        setLoadMoreError(null);
                    }
                } else if (searchParams.pageIndex === 1) {
                    setErrorMessage(result.errorMessage);
                    setRowsList(emptyImportPreviewRowsList());
                } else {
                    setLoadMoreError(result.errorMessage);
                }
            } catch (error) {
                if (
                    signal.aborted
                    || (error instanceof DOMException && error.name === "AbortError")
                ) {
                    return;
                }
                if (searchParams.pageIndex === 1) {
                    setErrorMessage("데이터를 불러오지 못했습니다.");
                } else {
                    setLoadMoreError("데이터를 불러오지 못했습니다.");
                }
            } finally {
                if (!signal.aborted) {
                    if (isFirstFetch) {
                        setIsLoading(false);
                    } else {
                        setIsLoadingMore(false);
                    }
                }
            }
        })();

        return () => {
            controller.abort();
        };
    }, [apiFetch, jobId, searchParams.pageIndex, searchParams.pageSize]);

    const loadMore = useCallback(() => {
        if (!rowsList.hasNextPage || isLoading || isLoadingMore || loadMoreError) {
            return;
        }
        setSearchParams((prev) => ({
            ...prev,
            pageIndex: prev.pageIndex + 1,
        }));
    }, [rowsList.hasNextPage, isLoading, isLoadingMore, loadMoreError]);

    const retryLoadMore = useCallback(() => {
        setLoadMoreError(null);
        loadMore();
    }, [loadMore]);

    return {
        rowsList,
        searchParams,
        isLoading,
        isLoadingMore,
        loadMoreError,
        errorMessage,
        loadMore,
        retryLoadMore,
        scrollResetKey,
    };
}