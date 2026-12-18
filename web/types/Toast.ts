import { createContext, useContext } from "react";

export type ToastType = "info" | "success" | "warning" | "error"

export type ItemOptions = {
    message: string,
    type?: ToastType,
    duration?: number,
}

export type ToastOptions = ItemOptions & {
    id: string,
}

type ToastContextValue = {
    addToast: (toast: ItemOptions) => void,
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("ToastContext not found");
    }
    return context;
}
