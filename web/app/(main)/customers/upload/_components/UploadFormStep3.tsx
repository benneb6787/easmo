import RadioGroup from "@/components/ui/RadioGroup";
import ImportPreviewTable from "./ImportPreviewTable";
import { useImportPreviewRows } from "../_hooks/useImportPreviewRows";
import { useSummary } from "../_hooks/useSummary";
import type { CustomerImportJob, ImportPreviewSummary } from "@/types/Customer";
import Checkbox from "@/components/ui/Check";

const radioItems = [
    {
        code: "UPDATE",
        value: "기존 고객 정보 업데이트",
    },
    {
        code: "SKIP",
        value: "기존 고객 정보 유지",
    }
];

type UploadFormStep3Props = {
    importJob: CustomerImportJob | null;
    summary: ImportPreviewSummary | null;
    duplicateHandling: "UPDATE" | "SKIP";
    errorHandling: boolean;
    lastJobIdRef: React.RefObject<string | null>;
    setSummary: (summary: ImportPreviewSummary | null) => void;
    setDuplicateHandling: (duplicateHandling: "UPDATE" | "SKIP") => void;
    setErrorHandling: (errorHandling: boolean) => void;
}

export default function UploadFormStep3({ 
    importJob,
    summary,
    duplicateHandling, 
    errorHandling,
    lastJobIdRef,
    setSummary,
    setDuplicateHandling,
    setErrorHandling,
}: UploadFormStep3Props) {
    const {
        rowsList,
        searchParams,
        isLoading: isRowsLoading,
        isLoadingMore,
        loadMoreError,
        errorMessage: rowsErrorMessage,
        loadMore,
        retryLoadMore,
        scrollResetKey,
    } = useImportPreviewRows(importJob?.jobId);
    useSummary(importJob?.jobId, lastJobIdRef, setSummary);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-6 p-4">
            {summary && summary.duplicateCount > 0 && (
                <div className="flex flex-col gap-2">
                    <div className="text-md font-medium cursor-default">
                        중복 고객 처리 방식
                    </div>

                    <RadioGroup
                        items={radioItems}
                        value={duplicateHandling}
                        onValueChange={(value) => setDuplicateHandling(value as "UPDATE" | "SKIP")}
                    />
                </div>
            )}
            {summary && summary.errorCount > 0 && (
                <div className="flex flex-col gap-2">
                    <div className="text-md font-medium cursor-default">
                        오류 고객 처리 방식
                    </div>

                    <Checkbox
                        text="오류 데이터 제외"
                        checked={errorHandling}
                        onCheckedChange={(checked) => setErrorHandling(checked as boolean)}
                    />
                </div>
            )}
            <div className="flex flex-col gap-2">
                <div className="text-md font-medium cursor-default">
                    데이터 검증 결과
                </div>
                {summary ? (
                    <p className="text-sm text-foreground cursor-default">
                        전체 {summary.total}건 | 신규 {summary.newCount}건 |
                        중복 {summary.duplicateCount}건 | 오류 {summary.errorCount}건
                    </p>
                ) : null}
            </div>
            <ImportPreviewTable
                rowsList={rowsList}
                searchParams={searchParams}
                isLoading={isRowsLoading}
                isLoadingMore={isLoadingMore}
                loadMoreError={loadMoreError}
                errorMessage={rowsErrorMessage}
                scrollResetKey={scrollResetKey}
                loadMore={loadMore}
                retryLoadMore={retryLoadMore}
            />
        </div>
    );
}