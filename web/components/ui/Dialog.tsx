import { Dialog as DialogPrimitive } from "@radix-ui/themes";
import { Flex } from "@radix-ui/themes";
import Button from "@/components/ui/Button";
export default function Dialog({
    title,
    description,
    confirmText = "확인",
    cancelText = "",
    content,
    maxWidth = "450px",
    onConfirm,
    onCancel,
    open,
    children,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Root> & {
    title?: string,
    description?: string,
    confirmText?: string,
    cancelText?: string,
    content?: React.ReactNode,
    maxWidth?: string,
    onConfirm: () => void,
    onCancel?: () => void,
    open?: boolean,
    children?: React.ReactNode
}) {
    return (
        <DialogPrimitive.Root open={open}>
            {
                children && (
                    <DialogPrimitive.Trigger>
                        {children}
                    </DialogPrimitive.Trigger>
                )
            }

            <DialogPrimitive.Content maxWidth={maxWidth}>
                <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description size="2" mb="4">
                    {description}
                </DialogPrimitive.Description>
                {content && (
                    <Flex direction="column" gap="3">
                        {content}
                    </Flex>
                )}
                <Flex gap="3" mt="4" justify="end">
                    {
                        cancelText && (
                            <DialogPrimitive.Close>
                                <Button variant="soft" intent="ghost" onClick={onCancel}>
                                    {cancelText}
                                </Button>
                            </DialogPrimitive.Close>
                        )
                    }
                    <DialogPrimitive.Close>
                        <Button onClick={onConfirm}>
                            {confirmText}
                        </Button>
                    </DialogPrimitive.Close>
                </Flex>
            </DialogPrimitive.Content>
        </DialogPrimitive.Root>
    )
}