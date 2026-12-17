import { Checkbox, Text, Flex } from "@radix-ui/themes";

export default function Check({
    isChecked = false, 
    disabled = false, 
    text = "",
    ...props
}: React.ComponentProps<typeof Checkbox> & {
    isChecked: boolean, 
    disabled?: boolean, 
    text?: string}) {
    return (
        <Text as="label" size="2">
            <Flex gap="2">
                <Checkbox defaultChecked={isChecked} disabled={disabled} {...props} />
                {text}
            </Flex>
        </Text>
    )
}