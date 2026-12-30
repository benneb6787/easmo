import { Dialog as DialogPrimitive } from "@radix-ui/themes";
import Button from "@/components/ui/Button";

export default function Dialog({
    title,
    description,
    confirmText = "확인",
    cancelText = "",
    content,
    maxWidth = "450px",
    customButtons,
    onConfirm,
    onCancel,
    open,
    onOpenChange,
    children,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Root> & {
    title?: string,
    description?: string,
    confirmText?: string,
    cancelText?: string,
    content?: React.ReactNode,
    maxWidth?: string,
    customButtons?: React.ReactNode,
    onConfirm?: () => void,
    onCancel?: () => void,
    open?: boolean,
    onOpenChange?: (open: boolean) => void,
    children?: React.ReactNode
}) {
    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            {
                children && (
                    <DialogPrimitive.Trigger>
                        {children}
                    </DialogPrimitive.Trigger>
                )
            }

            <DialogPrimitive.Content maxWidth={maxWidth}>
                <DialogPrimitive.Title className="flex-1 cursor-default">{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description size="2" mb="4" className="cursor-default" >
                    {description}
                </DialogPrimitive.Description>
                {content && (
                    <div className="flex flex-col gap-3">
                        {content}
                    </div>
                )}
                {
                    customButtons && (
                        <div className="flex flex-row gap-2 mt-4">
                            {customButtons}
                        </div>
                    )
                }
                {!customButtons && (
                    <div className="flex flex-row gap-2 justify-end mt-4">
                        {
                            !customButtons && cancelText && (
                                <DialogPrimitive.Close>
                                    <Button variant="soft" intent="ghost" onClick={onCancel}>
                                        {cancelText}
                                    </Button>
                                </DialogPrimitive.Close>
                            )
                        }
                        {
                            !customButtons && (
                                <DialogPrimitive.Close>
                                    <Button onClick={onConfirm}>
                                        {confirmText}
                                    </Button>
                                </DialogPrimitive.Close>
                            )
                        }
                    </div>
                )}
                
            </DialogPrimitive.Content>
        </DialogPrimitive.Root>
    )
}