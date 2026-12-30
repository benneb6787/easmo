import { RadioGroup as RadioGroupPrimitive } from "@radix-ui/themes";

export type RadioGroupItem = {
    code: string;
    value: string;
}
export default function RadioGroup({
    items = [],
    defaultValue = "",
    disabled = false,
    ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root> & {
    items: Array<RadioGroupItem>,
    defaultCode?: string,
    disabled?: boolean,
}) {
    return (
        <RadioGroupPrimitive.Root defaultValue={defaultValue} disabled={disabled} {...props}>
            {items.map((item) => (
                <RadioGroupPrimitive.Item key={item.code} value={item.code}>{item.value}</RadioGroupPrimitive.Item>
            ))}
        </RadioGroupPrimitive.Root>
    )
}