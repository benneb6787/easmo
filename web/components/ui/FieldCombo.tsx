import Field from "@/components/ui/Field";
import Combo from "@/components/ui/Combo";
import { ComboItem } from "@/components/ui/Combo";
import { useId } from "react";

type FieldComboProps = React.ComponentProps<typeof Combo> & {
    items: Array<ComboItem>,
    defaultCode?: string,
    disabled?: boolean,
    label?: string,
    maxWidth?: string,
    placeholder?: string,
    required?: boolean,
    direction?: "vertical" | "horizontal",
    popupMaxHeight?: string,
    onChange?: (value: string) => void,
    className?: string,
}

export default function FieldCombo({
    items = [],
    defaultValue = "",
    disabled = false,
    label = "값을 선택하세요",
    maxWidth = "100%",
    placeholder = "",
    required = false,
    direction = "vertical",
    popupMaxHeight = "300px",
    onChange,
    className = "",
    ...props
}: FieldComboProps) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction} className={className}>
            <Combo 
                id={controlId}
                items={items} 
                defaultValue={defaultValue} 
                disabled={disabled} 
                maxWidth={maxWidth} 
                placeholder={placeholder} 
                popupMaxHeight={popupMaxHeight} 
                onChange={onChange}
                {...props} 
            />
        </Field>
    )
}
