"use client";

import { createContext, useContext } from "react";

type DialogContextValue = {
    openDialog: (dialog: React.ReactNode, confirmCallback: () => void) => void;
    closeDialog: () => void;
};

export const DialogContext = createContext<DialogContextValue | null>(null);

export function useDialog() {
    const context = useContext(DialogContext);
    if (!context) {
        throw new Error("DialogContext not found");
    }
    return context;
}