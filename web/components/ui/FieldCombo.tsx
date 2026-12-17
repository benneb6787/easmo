import Field from "@/components/ui/Field";
import Combo from "@/components/ui/Combo";
import { ComboItem } from "@/components/ui/Combo";
import { useId } from "react";

export default function FieldCombo({
    items = [],
    defaultCode = "",
    disabled = false,
    label = "값을 선택하세요",
    maxWidth = "100%",
    placeholder = "",
    required = false,
    direction = "vertical",
    popupMaxHeight = "300px",
    ...props
}: React.ComponentProps<typeof Combo> & {
    items: Array<ComboItem>,
    defaultCode?: string,
    disabled?: boolean,
    label?: string,
    maxWidth?: string,
    placeholder?: string,
    required?: boolean,
    direction?: "vertical" | "horizontal",
    popupMaxHeight?: string,
}) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction}>
            <Combo 
                id={controlId}
                items={items} 
                defaultCode={defaultCode} 
                disabled={disabled} 
                maxWidth={maxWidth} 
                placeholder={placeholder} 
                popupMaxHeight={popupMaxHeight} 
                {...props} 
            />
        </Field>
    )
}
