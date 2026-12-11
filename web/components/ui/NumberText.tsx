import { TextField } from "@radix-ui/themes";

export default function NumberText({
    placeholder = "값을 입력하세요",
    ...props
}: React.ComponentProps<typeof TextField.Root> & {
    placeholder?: string,
}) {

    return (
        <TextField.Root
            placeholder={placeholder}
            type="number"
            {...props}
        /> 
    )
}