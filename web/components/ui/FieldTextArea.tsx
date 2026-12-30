import Field from "@/components/ui/Field";
import TextArea from "@/components/ui/TextArea";
import { useId } from "react";
export default function FieldTextArea({
    label,
    required = false,
    direction = "vertical",
    ...props
}: React.ComponentProps<typeof TextArea> & {
    label: string,
    direction?: "vertical" | "horizontal",
}) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction}>
            <TextArea id={controlId} {...props} />
        </Field>
    )
}