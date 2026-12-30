import { TextArea as TextAreaPrimitive } from "@radix-ui/themes";

export default function TextArea({
    placeholder = "값을 입력하세요",
    ...props
}: React.ComponentProps<typeof TextAreaPrimitive> & {
    placeholder?: string
}) {
    return (
        <TextAreaPrimitive placeholder={placeholder} {...props} />
    )
}