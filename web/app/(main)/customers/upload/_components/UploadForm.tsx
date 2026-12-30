"use client";

import UploadFormStep1 from "./UploadFormStep1";
import UploadFormStep2 from "./UploadFormStep2";
import UploadFormStep3 from "./UploadFormStep3";
import UploadFormStep4 from "./UploadFormStep4";
import Button from "@/components/ui/Button";
import Stepper from "@/components/ui/Stepper";
import { StepperInfo } from "@/components/ui/Stepper";
import { useState, useCallback, useRef, useMemo } from "react";
import type { CustomerImportJob, CustomsFileUploadResult, CustomerImportJobColumns, CustomerImportJobColumn } from "@/types/Customer";
import type { CompanyListColumnsData } from "@/types/Company";
import type { SaveImportMapping } from "@/types/Customer";
import type { ImportPreviewSummary, ImportExecuteResult } from "@/types/Customer";
import { useToast } from "@/context/ToastContext";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useRouter } from "next/navigation";
import { IMPORT_COLUMN_SKIP_VALUE } from "../_constants/column-mapping";
import Spinner from "@/components/ui/Spinner";

type UploadFormProps = {
    initialStepperInfo: StepperInfo[];
    companyListColumns: CompanyListColumnsData;
}

export default function UploadForm({ 
    initialStepperInfo, 
    companyListColumns 
}: UploadFormProps) {
    const apiFetch = useApiFetch();
    const { addToast } = useToast();
    const router = useRouter();

    const [stepDefinitions] = useState(() =>
        initialStepperInfo.map(({ id, title }) => ({ id, title })),
    );
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [maxUnlockedStepIndex, setMaxUnlockedStepIndex] = useState(0);
    const [advancing , setAdvancing] = useState(false);
    const advancingRef = useRef(false);

    // Step 1
    const [file, setFile] = useState<File | null>(null);
    const [fileNameInfo, setFileNameInfo] = useState<CustomsFileUploadResult | null>(null);
    const [csvDelimiter, setCsvDelimiter] = useState(",");
    const [isUploading, setIsUploading] = useState(false);
    
    // Step 2
    const [importJob, setImportJob] = useState<CustomerImportJob | null>(null);
    const [columns, setColumns] = useState<CustomerImportJobColumn[]>([]);
    const [columnForm, setColumnForm] = useState<Record<string, string> | null>(null);
    const columnFormRef = useRef<HTMLFormElement>(null);

    // Step 3
    const [duplicateHandling, setDuplicateHandling] = useState<"UPDATE" | "SKIP">("UPDATE");
    const [errorHandling, setErrorHandling] = useState<boolean>(false);
    const [summary, setSummary] = useState<ImportPreviewSummary | null>(null);
    const lastJobIdRef = useRef<string | null>(null);

    // Step 4
    const [executeResult, setExecuteResult] = useState<ImportExecuteResult | null>(null);

    const invalidateFromStep = useCallback((stepIndex: number) => {
        setMaxUnlockedStepIndex(stepIndex);
        setCurrentStepIndex((cur) => Math.min(cur, stepIndex));
        if (stepIndex < 3) {
            setExecuteResult(null);
        }
        if (stepIndex < 2) {
            lastJobIdRef.current = null;
            setSummary(null);
            setErrorHandling(false);
            setColumnForm(null);
        }
    }, []);

    const isStepperNavigationLocked = currentStepIndex >= 3;

    const stepperInfo = useMemo((): StepperInfo[] => {
        return stepDefinitions.map((step, index) => ({
            ...step,
            isActive:
                !isStepperNavigationLocked && index <= maxUnlockedStepIndex,
            isDone: index < maxUnlockedStepIndex,
        }));
    }, [stepDefinitions, maxUnlockedStepIndex, isStepperNavigationLocked]);

    const isNextDisabled = useMemo(() => {
        if(currentStepIndex === 0) {
            return fileNameInfo === null || isUploading;
        } else if(currentStepIndex === 1) {
            return !columns || columns.length === 0;
        } else if(currentStepIndex === 2) {
            return !summary || summary?.errorCount === summary?.total || (summary?.errorCount > 0 && !errorHandling);
        } else if(currentStepIndex === 3) {
            return !executeResult;
        }
        return false;
    }, [currentStepIndex, fileNameInfo, summary, errorHandling, isUploading, columns]);

    // Step 1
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

    const handleMappingChange = useCallback(() => {
        invalidateFromStep(1);
    }, [invalidateFromStep]);

    const handleDuplicateHandlingChange = useCallback((value: "UPDATE" | "SKIP") => {
        invalidateFromStep(2);
        setDuplicateHandling(value);
    }, [invalidateFromStep]);

    const handleErrorHandlingChange = useCallback((checked: boolean) => {
        invalidateFromStep(2);
        setErrorHandling(checked);
    }, [invalidateFromStep]);

    // Step 1 -> Step 2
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
                return false;
            }
        } catch (error) {
            console.log(error);
            return false;
        }
        return true;
    }, [apiFetch, getColumns, importJob, fileNameInfo, csvDelimiter, columns]);

    // Step 2 -> Step 3
    const saveColumnMappingFromForm = useCallback(async (): Promise<boolean> => {
        const form = columnFormRef.current;
        if(!form) {
            return false;
        }
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries().filter(([key, value]) => value !== IMPORT_COLUMN_SKIP_VALUE)) as Record<string, string>;
        
        if(columnForm && JSON.stringify(columnForm) === JSON.stringify(data)) {
            return true
        }

        if(Object.keys(data).length === 0) {
            addToast({
                message: "열 매핑 정보가 없습니다.",
                type: "error",
            });
            return false;
        }

        const values = Object.values(data);
        const fixedFieldKey = companyListColumns.fields.find(field => field.isFixed)?.fieldKey || "";
        if(!Object.values(data).some(value => value === fixedFieldKey)) {
            addToast({
                message: "고객 식별키가 매핑되지 않았습니다.",
                type: "error",
            });
            return false;
        }

        if(values.length !== new Set(Object.values(values)).size) {
            addToast({
                message: "동일한 열 매핑 정보가 존재합니다.",
                type: "error",
            });
            return false;
        }

        try {
            const result = await apiFetch<SaveImportMapping>(`/api/customers/import/jobs/${importJob?.jobId}/mapping`, {
                method: "POST",
                body: JSON.stringify({
                    columnMappings: Object.entries(data).map(([key, value]) => ({
                        columnIndex: parseInt(key),
                        fieldKey: value,
                    })),
                }),
            });

            if(!result.ok) {
                return false;
            }

            if(!result.data.saved) {
                addToast({
                    message: "열 매핑 정보를 저장하는데 실패했습니다.",
                    type: "error",
                });
                return false;
            }

            setColumnForm(data);
        } catch (error) {
            console.log(error);
            return false;
        }
        return true;
    }, [apiFetch, addToast, importJob]);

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

    // Stepper
    const checkNextStep = useCallback(async () => {
        if(currentStepIndex === 0) {
            return await actionCreateImportJob();
        } else if(currentStepIndex === 1) {
            return await saveColumnMappingFromForm();
        } else if(currentStepIndex === 2) {
            return await actionImportCustomers();
        } 
        return true;
    }, [currentStepIndex, csvDelimiter, 
        actionCreateImportJob, saveColumnMappingFromForm, actionImportCustomers
    ]);

    const handlePrevStep = useCallback(() => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(prev => prev - 1);
        }
    }, [currentStepIndex]);

    const handleNextStep = useCallback(async () => {
        if(advancingRef.current) {
            return;
        }
        advancingRef.current = true;
        setAdvancing(true);

        try {
            if(currentStepIndex === 3) {
                if(executeResult) {
                    router.push("/customers");
                }
                return;
            }

            const ok = await checkNextStep();
            if(!ok) return;
            
            const completed = currentStepIndex;
            setCurrentStepIndex(completed + 1);
            setMaxUnlockedStepIndex((prev) => Math.max(prev, completed + 1));
        } finally {
            advancingRef.current = false;
            setAdvancing(false);
        }
    }, [currentStepIndex, checkNextStep, router, executeResult]);

    const handleStepClick = useCallback((stepIndex: number) => {
        if (currentStepIndex >= 3) {
            return;
        }
        if (stepIndex <= maxUnlockedStepIndex) {
            setCurrentStepIndex(stepIndex);
        }
    }, [maxUnlockedStepIndex, currentStepIndex]);

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div 
                className={[
                    "hidden flex-row gap-4 items-center justify-center p-4",
                    "md:flex"
                ].join(" ")}
            >
                <Stepper 
                    stepperInfo={stepperInfo} 
                    currentStepIndex={currentStepIndex}
                    handleStepClick={handleStepClick} 
                />
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
                {
                    currentStepIndex === 0 && (
                        <UploadFormStep1 
                            initialFile={file}
                            csvDelimiter={csvDelimiter}
                            changeFile={changeFile}
                            changeFileNameInfo={changeFileNameInfo} 
                            changeCsvDelimiter={changeCsvDelimiter}
                            setIsUploading={setIsUploading}
                        />
                    )
                }
                {
                    currentStepIndex === 1 && columns.length === 0 && (
                        <div className="flex flex-col gap-2 items-center justify-center h-full">
                            <p>고객 컬럼 정보를 가져오는 중입니다.</p>
                            <Spinner />
                        </div>
                    )
                }
                {
                    currentStepIndex === 1 && columns.length > 0 && (
                        <UploadFormStep2 
                            formRef={columnFormRef}
                            columns={columns}
                            columnForm={columnForm}
                            companyListColumns={companyListColumns}
                            onMappingChange={handleMappingChange}
                        />
                    )
                }
                {
                    currentStepIndex === 2 && (
                        <UploadFormStep3 
                            importJob={importJob}
                            summary={summary}
                            duplicateHandling={duplicateHandling}
                            errorHandling={errorHandling}
                            lastJobIdRef={lastJobIdRef}
                            setSummary={setSummary}
                            setDuplicateHandling={handleDuplicateHandlingChange}
                            setErrorHandling={handleErrorHandlingChange}
                        />
                    )
                }
                {
                    currentStepIndex === 3 && (
                        <UploadFormStep4 
                            importJob={importJob ?? null}
                            executeResult={executeResult ?? null}
                        />
                    )
                }
            </div>
            <div className="mt-auto flex min-h-10 justify-end gap-2 p-4">
                {
                    currentStepIndex === 0 && (
                        <Button 
                            variant="outline" 
                            className={[
                                "flex-1 md:hidden ",
                            ].join(" ")}
                            onClick={() => router.back()}
                        >
                            뒤로가기
                        </Button>
                    )
                }
                {
                    currentStepIndex > 0 && currentStepIndex < 3 && (
                        <Button 
                            variant="outline" 
                            className={[
                                "flex-1 md:max-w-[160px]",
                            ].join(" ")}
                            disabled={advancing}
                            onClick={handlePrevStep}
                        >
                            이전
                        </Button>
                    )
                }
                <Button 
                    variant="solid"
                    intent="primary"
                    className="flex-1 md:max-w-[160px]"
                    disabled={isNextDisabled || advancing}
                    onClick={handleNextStep}
                >
                    {
                        currentStepIndex === 3 ? "고객 목록으로 돌아가기" : 
                        currentStepIndex === 2 ? "적용" : "다음"    
                    }
                </Button>
            </div>
        </div>
    )
}