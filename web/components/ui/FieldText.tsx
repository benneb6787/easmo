import Field from "@/components/ui/Field";
import Text from "@/components/ui/Text";
import { useId } from "react";
export default function FieldText({
    label,
    required = false,
    direction = "vertical",
    ...props
}: React.ComponentProps<typeof Text> & {
    label: string,
    direction?: "vertical" | "horizontal",
}) {
    const controlId = useId();
    return (
        <Field label={label} controlId={controlId} required={required} direction={direction}>
            <Text id={controlId} {...props} />
        </Field>
    )
}