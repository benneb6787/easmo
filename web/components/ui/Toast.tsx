"use client";

import * as RadixToast from "@radix-ui/react-toast";
import { useCallback, useState } from "react";
import type { ItemOptions, ToastOptions } from "@/types/Toast";
import { ToastContext } from "@/context/ToastContext";
import ToastItem from "./ToastItem";
import styles from "./Toast.module.css";


export default function ToastProvider({children}: {children: React.ReactNode}) {
    const [toasts, setToasts] = useState<ToastOptions[]>([]);

    const addToast = useCallback((toast: ItemOptions) => {
        setToasts((prev) => [...prev, { ...toast, id: crypto.randomUUID() }]);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts(toasts.filter((toast) => toast.id !== id));
    }, []);
    
    return (
        <ToastContext.Provider value={{addToast}}>
            <RadixToast.Provider>
                {children}

                <RadixToast.Viewport 
                    className={[
                        "fixed flex flex-col gap-2 bottom-0 right-0 max-w-sm m-0 p-4",
                        "line-style-none outline-none z-2147483647"
                    ].join(" ")}>
                    {
                        toasts.map((toast) => (
                            <ToastItem key={toast.id} {...toast} onOpenChange={(id) => removeToast(id)} />
                        ))
                    }
                </RadixToast.Viewport>
            </RadixToast.Provider>
        </ToastContext.Provider>
    )
}