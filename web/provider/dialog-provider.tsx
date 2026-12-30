"use client";

import { useState } from "react";
import { DialogContext } from "@/context/DialogContext";
import Dialog from "@/components/ui/Dialog";

export default function DialogProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [dialog, setDialog] = useState<React.ReactNode | null>(null);
    const [confirmCallback, setConfirmCallback] = useState<(() => void) | null>(null);

    const openDialog = (dialog: React.ReactNode, confirmCallback: () => void) => {
        setOpen(true);
        setDialog(dialog);
        setConfirmCallback(() => confirmCallback);
    }
    const closeDialog = () => {
        setOpen(false);
    }

    return (
        <DialogContext.Provider value={{ 
            openDialog: (
                dialog: React.ReactNode, 
                confirmCallback: () => void
            ) => openDialog(dialog, confirmCallback), 
            closeDialog: () => closeDialog()
        }}>
            <Dialog 
                open={open} 
                onOpenChange={setOpen} 
                content={dialog}
                onConfirm={confirmCallback ?? undefined}
            >
            </Dialog>
            {children}
        </DialogContext.Provider>
    )
}