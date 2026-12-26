import Field from "@/components/ui/Field";
import NumberText from "@/components/ui/NumberText";
import { useId } from "react";
export default function FieldNumberText({
    label,
    required = false,
    direction = "vertical",
    className = "",
    ...props
}: React.ComponentProps<typeof NumberText> & {
    label: string,
    required?: boolean,
    direction?: "vertical" | "horizontal",
    className?: string,
}) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction} className={className}>
            <NumberText id={controlId} {...props} />
        </Field>
    )
}