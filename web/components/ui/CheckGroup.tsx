"use client";

import { CheckboxGroup } from "@radix-ui/themes";

export type CheckGroupItem = {
    code: string;
    value: string;
}
export default function CheckGroup({
    items = [], 
    defaultCodes = [], 
    disabled = false,
    ...props
}: React.ComponentProps<typeof CheckboxGroup.Root> & {
    items: Array<CheckGroupItem>, 
    defaultCodes: string[],
    disabled?: boolean,
}) {
    return (
        <CheckboxGroup.Root defaultValue={defaultCodes} disabled={disabled} {...props}>
            {items.map((item) => (
                <CheckboxGroup.Item key={item.code} value={item.code}>
                    {item.value}
                </CheckboxGroup.Item>
            ))}
        </CheckboxGroup.Root>
    )
}