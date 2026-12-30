import { AlertDialog as AlertDialogPrimitive } from "@radix-ui/themes";
import { Flex } from "@radix-ui/themes";
import Button from "@/components/ui/Button";
export default function AlertDialog({
    title,
    description,
    confirmText = "확인",
    cancelText = "취소",
    onConfirm,
    children,
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Root> & {
    title: string,
    description: string,
    confirmText?: string,
    cancelText?: string,
    onConfirm: () => void,
    children: React.ReactNode
}) {
    return (
        <AlertDialogPrimitive.Root>
            <AlertDialogPrimitive.Trigger>
                {children}
            </AlertDialogPrimitive.Trigger>
            <AlertDialogPrimitive.Content maxWidth="450px">
                <AlertDialogPrimitive.Title>{title}</AlertDialogPrimitive.Title>
                <AlertDialogPrimitive.Description size="2">{description}</AlertDialogPrimitive.Description>

                <Flex gap="3" mt="4" justify="end">
                    <AlertDialogPrimitive.Cancel>
                        <Button variant="soft" intent="ghost">
                            {cancelText}
                        </Button>
                    </AlertDialogPrimitive.Cancel>
                    <AlertDialogPrimitive.Action>
                        <Button onClick={onConfirm} variant="solid" intent="primary">
                            {confirmText}
                        </Button>
                    </AlertDialogPrimitive.Action>
                </Flex>
            </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Root>
    )
}