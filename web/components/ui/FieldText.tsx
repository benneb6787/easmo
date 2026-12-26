import Field from "@/components/ui/Field";
import TextBox from "@/components/ui/TextBox";
import { forwardRef, useId } from "react";

type FieldTextProps = React.ComponentProps<typeof TextBox> & {
    label: string;
    direction?: "vertical" | "horizontal";
    invalid?: boolean;
    className?: string;
};

const FieldText = forwardRef<HTMLInputElement, FieldTextProps>(function FieldText(
    {
        label,
        required = false,
        direction = "vertical",
        invalid = false,
        className = "",
        ...props
    },
    ref,
) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction} className={className}>
            <TextBox id={controlId} required={required} invalid={invalid} {...props} ref={ref} />
        </Field>
    );
});

export default FieldText;