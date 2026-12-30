import { useEffect } from "react";
import { useApiFetch } from "@/hooks/useApiFetch";
import type { ImportPreviewSummary } from "@/types/Customer";

export function useSummary(
    jobId: string | null | undefined,
    lastJobIdRef: React.RefObject<string | null>,
    setSummary: (summary: ImportPreviewSummary | null) => void
) {
    const apiFetch = useApiFetch();
    
    useEffect(() => {
        if (!jobId) {
            lastJobIdRef.current = null;
            return;
        }

        const jobChanged = lastJobIdRef.current !== jobId;
        lastJobIdRef.current = jobId;
        if (jobChanged) {
            setSummary(null);
        }
        
        const controller = new AbortController();
        const { signal } = controller;
        
        (async () => {
            try {
                const result = await apiFetch<ImportPreviewSummary>(
                    `/api/customers/import/jobs/${jobId}/preview/summary`,
                    { method: "GET", signal },
                );
                if (signal.aborted) {
                    return;
                }
                if (!result.ok) {
                    return;
                }
                setSummary(result.data);
            } catch (error) {
                if (
                    signal.aborted
                    || (error instanceof DOMException && error.name === "AbortError")
                ) {
                    return;
                }
                console.error("error: ", error);
            } 
        })();

        return () => {
            controller.abort();
        };
    }, [jobId, setSummary, apiFetch]);
}