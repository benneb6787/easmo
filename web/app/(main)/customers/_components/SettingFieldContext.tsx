import { ListColumnField } from "@/types/Company";
import Popover from "@/components/ui/Popover";
import Button from "@/components/ui/Button";
import List from "@/components/ui/List";
import { PlusIcon } from "lucide-react";
import { useMemo } from "react";

type SettingFieldContextProps = {
    fields: ListColumnField[];
    selectedCodes: string[];
    onSelectedFieldsChange: (codes: string[]) => void;
}

export default function SettingFieldContext({
    fields,
    selectedCodes,
    onSelectedFieldsChange,
}: SettingFieldContextProps) {
    const handleChange = (codes: string[]) => {
        onSelectedFieldsChange(codes)
    }

    const listItems = useMemo(() => fields.map((field) => ({
        code: field.fieldKey,
        value: field.label,
    })), [fields]);


    return (
        <Popover
            width="300px"
            content={
                <List 
                    height="280px"
                    selectionMode="multiple"
                    items={listItems} 
                    selectedCodes={selectedCodes} 
                    onChange={handleChange} 
                    className="border-none bg-transparent p-0"
                />
            }
        >
            <Button
                variant="outline"
                size="sm"
            >
                <PlusIcon className="w-4 h-4" />
                고객 속성 변경
            </Button>
        </Popover>
    );
}