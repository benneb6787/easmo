import { Select, Flex } from "@radix-ui/themes";

export type ComboItem = {
    code: string;
    value: string;
}

type ComboProps = React.ComponentProps<typeof Select.Root> & {
    items: Array<ComboItem>,
    id?: string,
    defaultCode?: string,
    disabled?: boolean,
    maxWidth?: string,
    placeholder?: string,
    popupMaxHeight?: string,
    onChange?: (value: string) => void
}

export default function Combo({
    items = [],
    id,
    defaultValue = "",
    disabled = false,
    maxWidth = "100%",
    placeholder = "값을 선택하세요",
    popupMaxHeight = "300px",
    onChange,
    ...props
}: ComboProps) {
    return (
        <Flex 
            direction="column" 
            gap="2" 
            style={{ maxWidth: maxWidth }}
            className="relative"
        >
            <Select.Root 
                defaultValue={defaultValue} 
                disabled={disabled} 
                {...props}
            >
                <Select.Trigger 
                    id={id} 
                    placeholder={placeholder} 
                    onChange={(event) => onChange?.(event.target.value)} 
                />
                <Select.Content 
                    position="popper" 
                    align="start" 
                    side="bottom" 
                    sideOffset={4} 
                    style={{ maxHeight: `min(${popupMaxHeight}, var(--radix-select-content-available-height))` }}
                >
                    {items.map((item: ComboItem) => (
                        <Select.Item 
                            key={item.code} 
                            value={item.code}
                        >
                            {item.value}
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Root>
        </Flex>
    )
}