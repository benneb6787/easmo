import Field from "@/components/ui/Field";
import Check from "@/components/ui/Check";
import { forwardRef, useId } from "react";

type FieldCheckProps = React.ComponentProps<typeof Check> & {
    label: string;
    direction?: "vertical" | "horizontal";
    invalid?: boolean;
    className?: string;
};

const FieldCheck = forwardRef<HTMLInputElement, FieldCheckProps>(function FieldCheck(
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
            <Check id={controlId} required={required} {...props} ref={ref} />
        </Field>
    );
});

export default FieldCheck;