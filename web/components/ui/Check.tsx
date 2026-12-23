import { Checkbox, Text, Flex } from "@radix-ui/themes";

export default function Check({
    isChecked = false,
    disabled = false, 
    text = "",
    onCheckedChange = (checked: boolean) => {},
    ...props
}: React.ComponentProps<typeof Checkbox> & {
    isChecked: boolean, 
    disabled?: boolean, 
    text?: string,
    onCheckedChange?: (checked: boolean) => void}) {
    return (
        <>
            {text ? (
                <Text as="label" size="2">
                    <Flex gap="2">
                        <Checkbox defaultChecked={isChecked} disabled={disabled} onCheckedChange={onCheckedChange} {...props} />
                        {text}
                    </Flex>
                </Text>
            ) : (
                <Checkbox defaultChecked={isChecked} disabled={disabled} onCheckedChange={onCheckedChange} {...props} />
            )}
        </>
    )
}