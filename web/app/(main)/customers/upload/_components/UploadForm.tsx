"use client";

import UploadFormStep1 from "./UploadFormStep1";
import UploadFormStep2 from "./UploadFormStep2";
import UploadFormStep3 from "./UploadFormStep3";
import UploadFormStep4 from "./UploadFormStep4";
import Button from "@/components/ui/Button";
import Stepper from "@/components/ui/Stepper";
import Spinner from "@/components/ui/Spinner";
import type { CompanyListColumnsData } from "@/types/Company";
import { useRouter } from "next/navigation";
import { useImportNavigation } from "../_hooks/useImportNavigation";
import { useImportJobFlow } from "../_hooks/useImportJobFlow";
import { useImportMapping } from "../_hooks/useImportMapping";
import { useImportExecute } from "../_hooks/useImportExecute";
import { useCallback, useMemo, useRef } from "react";

export default function UploadForm({ companyListColumns }: { companyListColumns: CompanyListColumnsData }) {
    const router = useRouter();

    const invalidateRef = useRef<(stepIndex: number) => void>(() => {});
    const notifyInvalidate = useCallback((stepIndex: number) => {
        invalidateRef.current(stepIndex);
    }, []);

    const nav = useImportNavigation();
    const job = useImportJobFlow(notifyInvalidate);
    const mapping = useImportMapping({
        importJob: job.importJob,
        companyListColumns,
        columnForm: job.columnForm,
        columnFormRef: job.columnFormRef,
        setColumnForm: job.setColumnForm,
    });
    const execute = useImportExecute({
        importJob: job.importJob,
    });

    const invalidateFromStep = useCallback((stepIndex: number) => {
        nav.clampToStep(stepIndex);
        execute.resetFromStep(stepIndex);
        job.resetFromStep(stepIndex);
    }, [nav, execute, job]);

    invalidateRef.current = invalidateFromStep;

    const isNextDisabled = useMemo(() => {
        if(nav.currentStepIndex === 0) {
            return job.fileNameInfo === null || job.isUploading;
        } else if(nav.currentStepIndex === 1) {
            return !job.columns || job.columns.length === 0;
        } else if(nav.currentStepIndex === 2) {
            return !execute.summary || execute.summary?.errorCount === execute.summary?.total || (execute.summary?.errorCount > 0 && !execute.errorHandling);
        } else if(nav.currentStepIndex === 3) {
            return !execute.executeResult;
        }
        return false;
    }, [nav.currentStepIndex, job.fileNameInfo, job.columns, execute.summary, execute.errorHandling, job.isUploading]);

    const handleMappingChange = useCallback((value: string, columnIndex: number) => {
        job.setLastSavedMapping(prev => {
            return prev ? { ...prev, [columnIndex]: value } : { [columnIndex]: value };
        });
        invalidateFromStep(1);
    }, [invalidateFromStep, job.setColumnForm]);

    const handleDuplicateHandlingChange = useCallback((value: "UPDATE" | "SKIP") => {
        invalidateFromStep(2);
        execute.setDuplicateHandling(value);
    }, [invalidateFromStep, execute]);

    const handleErrorHandlingChange = useCallback((checked: boolean) => {
        invalidateFromStep(2);
        execute.setErrorHandling(checked);
    }, [invalidateFromStep, execute]);

    // Stepper
    const checkNextStep = useCallback(async () => {
        if(nav.currentStepIndex === 0) {
            return await job.actionCreateImportJob();
        } else if(nav.currentStepIndex === 1) {
            return await mapping.saveColumnMappingFromForm();
        } else if(nav.currentStepIndex === 2) {
            return await execute.actionImportCustomers();
        } 
        return true;
    }, [nav.currentStepIndex, job.actionCreateImportJob, mapping.saveColumnMappingFromForm, execute.actionImportCustomers]);

    const handlePrevStep = useCallback(() => {
        nav.movePrevStep();
    }, [nav.movePrevStep]);

    const handleNextStep = useCallback(async () => {
        if(nav.currentStepIndex === 3) {
            if(execute.executeResult) {
                router.push("/customers");
            }
            return;
        }
        await nav.moveNextStep(checkNextStep);
    }, [nav.moveNextStep, checkNextStep, router, execute.executeResult]);


    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div 
                className={[
                    "hidden flex-row gap-4 items-center justify-center p-4",
                    "md:flex"
                ].join(" ")}
            >
                <Stepper 
                    stepperInfo={nav.stepperInfo} 
                    currentStepIndex={nav.currentStepIndex}
                    handleStepClick={nav.moveToStep} 
                />
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
                {
                    nav.currentStepIndex === 0 && (
                        <UploadFormStep1 
                            initialFile={job.file}
                            csvDelimiter={job.csvDelimiter}
                            changeFile={job.changeFile}
                            changeFileNameInfo={job.changeFileNameInfo} 
                            changeCsvDelimiter={job.changeCsvDelimiter}
                            setIsUploading={job.setIsUploading}
                        />
                    )
                }
                {
                    nav.currentStepIndex === 1 && job.columns.length === 0 && (
                        <div className="flex flex-col gap-2 items-center justify-center h-full">
                            <p>고객 컬럼 정보를 가져오는 중입니다.</p>
                            <Spinner />
                        </div>
                    )
                }
                {
                    nav.currentStepIndex === 1 && job.columns.length > 0 && (
                        <UploadFormStep2 
                            formRef={job.columnFormRef}
                            columns={job.columns}
                            columnForm={job.columnForm}
                            companyListColumns={companyListColumns}
                            lastSavedMapping={job.lastSavedMapping}
                            onMappingChange={handleMappingChange}
                        />
                    )
                }
                {
                    nav.currentStepIndex === 2 && (
                        <UploadFormStep3 
                            importJob={job.importJob}
                            summary={execute.summary}
                            duplicateHandling={execute.duplicateHandling}
                            errorHandling={execute.errorHandling}
                            lastJobIdRef={execute.lastJobIdRef}
                            setSummary={execute.setSummary}
                            setDuplicateHandling={handleDuplicateHandlingChange}
                            setErrorHandling={handleErrorHandlingChange}
                        />
                    )
                }
                {
                    nav.currentStepIndex === 3 && (
                        <UploadFormStep4 
                            importJob={job.importJob ?? null}
                            executeResult={execute.executeResult ?? null}
                        />
                    )
                }
            </div>
            <div className="mt-auto flex min-h-10 justify-end gap-2 p-4">
                {
                    nav.currentStepIndex === 0 && (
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
                    nav.currentStepIndex > 0 && nav.currentStepIndex < 3 && (
                        <Button 
                            variant="outline" 
                            className={[
                                "flex-1 md:max-w-[160px]",
                            ].join(" ")}
                            disabled={nav.advancing}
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
                    disabled={isNextDisabled || nav.advancing}
                    onClick={handleNextStep}
                >
                    {
                        nav.currentStepIndex === 3 ? "고객 목록으로 돌아가기" : 
                        nav.currentStepIndex === 2 ? "적용" : "다음"    
                    }
                </Button>
            </div>
        </div>
    )
}