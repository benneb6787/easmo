import type { CustomerImportJob, ImportExecuteResult, ImportValidationErrorsExportResult } from "@/types/Customer";
import Button from "@/components/ui/Button";
import { DownloadIcon } from "lucide-react";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useCallback } from "react";
import { formatNumber } from "@/utils/number";
import { getCurrentTimestamp } from "@/utils/time";
import { buildAppFileDownloadPath } from "@/utils/file-download";

type UploadFormStep4Props = {
    importJob: CustomerImportJob | null;
    executeResult: ImportExecuteResult | null;
}

export default function UploadFormStep4({ 
    importJob,
    executeResult,
}: UploadFormStep4Props) {
    const apiFetch = useApiFetch();

    const handleDownloadErrorLog = useCallback(async () => {
        try {
            const result = await apiFetch<ImportValidationErrorsExportResult>(`/api/customers/import/jobs/${importJob?.jobId}/export`, {
                method: "POST",
            });
            if(!result.ok) {
                return;
            }
            
            if (!result.data.errorReportFileName) {
                return;
            }

            const downloadPath = buildAppFileDownloadPath({
                fileName: result.data.errorReportFileName,
                downloadAs: `ERROR_REPORT_${getCurrentTimestamp()}.csv`,
                deleteAfter: true,
            });
            
            window.location.assign(downloadPath);
        } catch (error) {
            console.error(error);
        }
    }, [apiFetch, importJob?.jobId]);

    return (
        <div className="flex flex-col gap-6 p-4">
            <div className="flex flex-col gap-2">
                <div className="text-md font-medium cursor-default">
                    적용 결과 확인
                </div>
                {
                    executeResult && executeResult?.createdCount > 0 && (
                        <div className="flex flex-row gap-2">
                            <div className="min-w-20">신규 등록 고객</div>
                            <div className="font-bold">{formatNumber(executeResult?.createdCount)}건</div>
                        </div>
                    )
                }
                {
                    executeResult && executeResult?.updatedCount > 0 && (
                        <div className="flex flex-row gap-2">
                            <div className="min-w-20">기존 고객 정보 업데이트</div>
                            <div className="font-bold">{formatNumber(executeResult?.updatedCount)}건</div>
                        </div>
                    )
                }
                {
                    executeResult && executeResult?.skippedCount > 0 && (
                        <div className="flex flex-row gap-2">
                            <div className="min-w-20">기존 고객 정보 유지</div>
                            <div className="font-bold">{formatNumber(executeResult?.skippedCount)}건</div>
                        </div>
                    )
                }
                {
                    executeResult && executeResult?.failedCount > 0 && (
                        <div className="flex flex-row gap-2">
                            <div className="min-w-20">오류 고객</div>
                            <div className="font-bold">{formatNumber(executeResult?.failedCount)}건</div>
                        </div>
                    )
                }
            </div>
            {
                executeResult && executeResult?.failedCount > 0 && (
                    <div className="flex flex-col gap-2">
                        <div className="text-md font-medium cursor-default">
                            오류 내역 다운로드
                        </div>
                        <div>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleDownloadErrorLog()}
                            >
                                <DownloadIcon className="w-4 h-4" />
                                <span>오류 내역 다운로드</span>
                            </Button>
                        </div>
                    </div>
                )
            }
        </div>
    )
}