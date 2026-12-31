import { useCallback } from "react";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useToast } from "@/context/ToastContext";
import type { SaveImportMapping, CustomerImportJob } from "@/types/Customer";
import type { CompanyListColumnsData } from "@/types/Company";
import { IMPORT_COLUMN_SKIP_VALUE } from "../_constants/column-mapping";

type UseImportMappingProps = {
    importJob: CustomerImportJob | null;
    companyListColumns: CompanyListColumnsData;
    columnForm: Record<string, string> | null;
    columnFormRef: React.RefObject<HTMLFormElement | null>;
    setColumnForm: (columnForm: Record<string, string> | null) => void;
}
export const useImportMapping = ({
    importJob,
    companyListColumns,
    columnForm,
    columnFormRef,
    setColumnForm,
}: UseImportMappingProps) => {
    const apiFetch = useApiFetch();
    const { addToast } = useToast();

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
    }, [apiFetch, addToast, importJob, companyListColumns, columnForm, columnFormRef, setColumnForm]);

    return {
        saveColumnMappingFromForm,
    }
}