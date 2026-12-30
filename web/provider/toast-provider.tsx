"use client";

import * as RadixToast from "@radix-ui/react-toast";
import { useCallback, useState } from "react";
import type { ItemOptions, ToastOptions } from "@/types/Toast";
import { ToastContext } from "@/context/ToastContext";
import Toast from "@/components/ui/Toast";

export default function ToastProvider({children}: {children: React.ReactNode}) {
    const [toasts, setToasts] = useState<ToastOptions[]>([]);

    const addToast = useCallback((toast: ItemOptions) => {
        setToasts((prev) => [...prev, { ...toast, id: crypto.randomUUID()}]);
    }, [toasts]);

    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter((toast) => toast.id !== id));
    }, [toasts]);
    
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
                            <Toast 
                                key={toast.id} 
                                onOpenChange={(id) => removeToast(id) }
                                {...toast} 
                            />
                        ))
                    }
                </RadixToast.Viewport>
            </RadixToast.Provider>
        </ToastContext.Provider>
    )
}