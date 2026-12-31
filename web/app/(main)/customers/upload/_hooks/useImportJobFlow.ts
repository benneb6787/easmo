import { useCallback, useState, useRef } from "react";
import type { CustomsFileUploadResult, CustomerImportJob, CustomerImportJobColumns, CustomerImportJobColumn } from "@/types/Customer";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useToast } from "@/context/ToastContext";

export const useImportJobFlow = (invalidateFromStep: (stepIndex: number) => void) => {
    const apiFetch = useApiFetch();
    const { addToast } = useToast();

    // Step 1
    const [file, setFile] = useState<File | null>(null);
    const [fileNameInfo, setFileNameInfo] = useState<CustomsFileUploadResult | null>(null);
    const [csvDelimiter, setCsvDelimiter] = useState(",");
    const [isUploading, setIsUploading] = useState(false);

    // Step 2
    const [importJob, setImportJob] = useState<CustomerImportJob | null>(null);
    const [columns, setColumns] = useState<CustomerImportJobColumn[]>([]);
    const [columnForm, setColumnForm] = useState<Record<string, string> | null>(null);
    const [lastSavedMapping, setLastSavedMapping] = useState<Record<string, string> | null>(null);
    const columnFormRef = useRef<HTMLFormElement>(null);

    const changeFile = useCallback((file: File | null) => {
        setFile(file);
        setImportJob(null);
        invalidateFromStep(0);
        setColumns([]);
    }, [invalidateFromStep]);

    const changeFileNameInfo = useCallback((fileNameInfo: CustomsFileUploadResult | null) => {
        setFileNameInfo(fileNameInfo);
        setImportJob(null);
        invalidateFromStep(0);
        setColumns([]);
    }, [invalidateFromStep]);

    const changeCsvDelimiter = useCallback((delimiter: string) => {
        setCsvDelimiter(delimiter);
        setImportJob(null);
        setColumns([]);
        invalidateFromStep(0);
    }, [invalidateFromStep]);

    
    const getColumns = useCallback(async (importJob: CustomerImportJob): Promise<boolean> => {
        if(!importJob) {
            return false;
        }

        try {
            const result = await apiFetch<CustomerImportJobColumns>(`/api/customers/import/jobs/${importJob?.jobId}/columns`);
            if(!result.ok) {
                return false;
            }

            const uploadColumns = result.data.columns;
            if(uploadColumns.length === 0) {
                addToast({
                    message: "업로드 할 고객 정보가 없습니다.",
                    type: "error",
                });
                return false;
            }

            setColumns(uploadColumns);
        } catch (error) {
            console.log(error);
            return false;
        } 
        return true;
    }, [apiFetch, addToast]);

    const actionCreateImportJob = useCallback(async (): Promise<boolean> => {
        if(importJob && columns.length > 0) {
            return true;
        }

        if(importJob) {
            return await getColumns(importJob);
        }

        try {
            const jobBody = fileNameInfo && fileNameInfo.storedFileName.endsWith(".csv") ? {
                storedFileName: fileNameInfo.storedFileName,
                originalFileName: fileNameInfo.originalFileName,
                csvDelimiter: csvDelimiter,
            } : fileNameInfo;

            const result = await apiFetch<CustomerImportJob>("/api/customers/import/jobs", {
                method: "POST",
                body: JSON.stringify(jobBody),
            });
            if(!result.ok) {
                return false;
            }
            setImportJob(result.data);

            const columnOk = await getColumns(result.data)
            if(!columnOk) {
                setImportJob(null);
                return false;
            }
        } catch (error) {
            console.log(error);
            return false;
        }
        return true;
    }, [apiFetch, getColumns, importJob, fileNameInfo, csvDelimiter, columns]);

    const resetFromStep = useCallback((stepIndex: number) => {
        if (stepIndex < 1) {
            setLastSavedMapping(null);
        }
        if (stepIndex < 2) {
            setColumnForm(null);
        }
    }, []);

    return {
        file,
        fileNameInfo,
        csvDelimiter,
        isUploading,
        importJob,
        columns,
        columnForm,
        columnFormRef,
        lastSavedMapping,
        changeFile,
        changeFileNameInfo,
        changeCsvDelimiter,
        actionCreateImportJob,
        getColumns,
        setColumnForm,
        setIsUploading,
        resetFromStep,
        setLastSavedMapping,
    }
}