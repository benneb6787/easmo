import Field from "@/components/ui/Field";
import NumberText from "@/components/ui/NumberText";
import { useId } from "react";
export default function FieldNumberText({
    label,
    required = false,
    direction = "vertical",
    ...props
}: React.ComponentProps<typeof NumberText> & {
    label: string,
    required?: boolean,
    direction?: "vertical" | "horizontal",
}) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction}>
            <NumberText id={controlId} {...props} />
        </Field>
    )
}