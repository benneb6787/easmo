"use client";

import { createContext, useContext } from "react";
import type { ItemOptions } from "@/types/Toast";

type ToastContextValue = {
    addToast: (toast: ItemOptions) => void;
};

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("ToastContext not found");
    }
    return context;
}