import { useApiFetch } from "@/hooks/useApiFetch";
import { useToast } from "@/context/ToastContext";
import { useState, useCallback, useRef } from "react";
import type { ImportPreviewSummary, ImportExecuteResult } from "@/types/Customer";
import type { CustomerImportJob } from "@/types/Customer";

type UseImportExecuteProps = {
    importJob: CustomerImportJob | null;
}
export const useImportExecute = ({
    importJob,
}: UseImportExecuteProps) => {
    const apiFetch = useApiFetch();
    const { addToast } = useToast();

    // Step 3
    const [duplicateHandling, setDuplicateHandling] = useState<"UPDATE" | "SKIP">("UPDATE");
    const [errorHandling, setErrorHandling] = useState<boolean>(false);
    const [summary, setSummary] = useState<ImportPreviewSummary | null>(null);
    const lastJobIdRef = useRef<string | null>(null);

    // Step 4
    const [executeResult, setExecuteResult] = useState<ImportExecuteResult | null>(null);

    // Step 3 -> Step 4
    const actionImportCustomers = useCallback(async (): Promise<boolean> => {
        try {
            const result = await apiFetch<ImportExecuteResult>(`/api/customers/import/jobs/${importJob?.jobId}/execute`, {
                method: "POST",
                body: JSON.stringify({
                    duplicateHandling: duplicateHandling,
                }),
            });
            if(!result.ok) {
                return false;
            }

            if(!result.data.createdCount && !result.data.updatedCount && !result.data.skippedCount && !result.data.failedCount) {
                addToast({
                    message: "데이터 적용 중 오류가 발생했습니다.",
                    type: "error",
                });
                return false;
            }
            setExecuteResult(result.data);
        } catch (error) {
            console.log(error);
            return false;
        }
        return true;
    }, [apiFetch, addToast, importJob, duplicateHandling]);

    const resetFromStep = useCallback((stepIndex: number) => {
        if (stepIndex < 3) {
            setExecuteResult(null);
        }
        if (stepIndex < 2) {
            lastJobIdRef.current = null;
            setSummary(null);
            setErrorHandling(false);
        }
    }, []);

    return {
        duplicateHandling,
        errorHandling,
        summary,
        lastJobIdRef,
        executeResult,
        setDuplicateHandling,
        setErrorHandling,
        setSummary,
        setExecuteResult,
        actionImportCustomers,
        resetFromStep,
    }
}