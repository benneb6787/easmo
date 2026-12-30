export type ToastType = "info" | "success" | "warning" | "error";

export type ItemOptions = {
    message: string;
    type?: ToastType;
    duration?: number;
};

export type ToastOptions = ItemOptions & {
    id: string;
};