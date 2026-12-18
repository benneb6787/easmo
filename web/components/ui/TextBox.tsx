import { TextField } from "@radix-ui/themes";
import { SearchIcon } from "lucide-react";
import { forwardRef } from "react";

type TextBoxType = "text" | "password" | "email" |"tel" | "url" | "search";

type TextBoxProps = React.ComponentProps<typeof TextField.Root> & {
    placeholder?: string;
    type?: TextBoxType;
    required?: boolean;
    invalid?: boolean;
};

const TextBox = forwardRef<HTMLInputElement, TextBoxProps>(function TextBox(
    {
        placeholder = "값을 입력하세요",
        type = "text",
        required = false,
        invalid = false,
        ...props
    },
    ref,
) {
    const isSearch = type === "search";

    return (
        <TextField.Root
            ref={ref}
            aria-invalid={invalid}
            placeholder={placeholder}
            type={type}
            required={required}
            {...props}
        >
            {isSearch ? (
                <TextField.Slot>
                    <SearchIcon size={14} aria-hidden />
                </TextField.Slot>
            ) : null}
        </TextField.Root>
    );
});

export default TextBox;