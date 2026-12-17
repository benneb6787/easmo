import { Select, Flex } from "@radix-ui/themes";

export type ComboItem = {
    code: string;
    value: string;
}

export default function Combo({
    items = [],
    id,
    defaultCode = "",
    disabled = false,
    maxWidth = "100%",
    placeholder = "값을 선택하세요",
    popupMaxHeight = "300px",
    ...props
}: React.ComponentProps<typeof Select.Root> & {
    items: Array<ComboItem>,
    id?: string,
    defaultCode?: string,
    disabled?: boolean,
    maxWidth?: string,
    placeholder?: string,
    popupMaxHeight?: string,
}) {
    return (
        <Flex 
            direction="column" 
            gap="2" 
            style={{ maxWidth: maxWidth }}
            className="relative"
        >
            <Select.Root 
                defaultValue={defaultCode} 
                disabled={disabled} 
                {...props}
            >
                <Select.Trigger id={id} placeholder={placeholder} />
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