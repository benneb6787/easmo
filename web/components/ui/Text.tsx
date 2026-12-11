import { TextField } from "@radix-ui/themes";
import { SearchIcon } from "lucide-react";

type TextType = "text" | "password" | "email" |"tel" | "url" | "search";

export default function Text({
    placeholder = "값을 입력하세요",
    type = "text",
    ...props
}: React.ComponentProps<typeof TextField.Root> & {
    placeholder?: string,
    type?: TextType,
}) {
    const isSearch = type === "search";

    return (
        <TextField.Root
            placeholder={placeholder}
            type={type}
            {...props}
        > {
            isSearch && (
                <TextField.Slot>
                    <SearchIcon size={14} />
                </TextField.Slot>
            )
        }
        </TextField.Root>
    )
}