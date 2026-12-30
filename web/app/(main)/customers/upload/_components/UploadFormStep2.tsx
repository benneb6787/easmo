import type { CompanyListColumnsData } from "@/types/Company";
import type { CustomerImportJobColumn } from "@/types/Customer";
import FieldCombo from "@/components/ui/FieldCombo";
import ScrollArea from "@/components/ui/ScrollArea";
import { IMPORT_COLUMN_SKIP_VALUE } from "../_constants/column-mapping";

type UploadFormStep2Props = {
    formRef: React.RefObject<HTMLFormElement | null>;
    columns: CustomerImportJobColumn[];
    columnForm: Record<string, string> | null;
    companyListColumns: CompanyListColumnsData;
    onMappingChange: () => void;
}

export default function UploadFormStep2({ 
    formRef,
    columns,
    columnForm,
    companyListColumns,
    onMappingChange,
}: UploadFormStep2Props) {
    const columnMappingArr = columns.map((column: CustomerImportJobColumn, index: number) => ({
        [column.header]: columnForm?.[index] || companyListColumns.fields.find(field => (
            field.fieldKey === column.header || field.label === column.header))?.fieldKey || IMPORT_COLUMN_SKIP_VALUE
    }));
    const columnMapping = columnMappingArr.reduce((acc, curr) => ({ ...acc, ...curr }), {});
    
    return (
        <ScrollArea className="flex min-h-0 flex-1 flex-col p-4">
            <div className="text-md font-medium cursor-default">
                업로드 정보 매핑
            </div>
            <form 
                ref={formRef}
                className={[
                    "flex flex-col gap-4 pt-4",
                    "md:flex-row md:flex-wrap",
                ].join(" ")}>
                {
                    columns.map((column: CustomerImportJobColumn) => (
                        <FieldCombo
                            key={`${column.header}-${column.columnIndex}`}
                            name={String(column.columnIndex)}
                            items={
                                [{
                                    code: IMPORT_COLUMN_SKIP_VALUE,
                                    value: "매핑 안 함",
                                }].concat(
                                companyListColumns.fields.map(field => ({
                                    code: field.fieldKey,
                                    value: field.label,
                                }))
                            )}
                            label={column.header}
                            defaultValue={columnMapping[column.header]}
                            onChange={() => onMappingChange()}
                            className="flex-0 basis-[calc(50%-8px)]"
                        />
                    ))
                }
            </form>
        </ScrollArea>
    )
}