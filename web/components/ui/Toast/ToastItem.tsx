"use client";

import { InfoIcon, CheckCircle2Icon, AlertTriangleIcon, AlertCircleIcon } from "lucide-react";
import * as RadixToast from "@radix-ui/react-toast";
import styles from "./Toast.module.css";
import type { ToastOptions } from "@/types/Toast";


type ToastItemProps = ToastOptions & {
    onOpenChange: (id: string) => void,
}

export default function ToastItem({
    id, 
    message, 
    type = "info", 
    duration = 3000, 
    onOpenChange
}: ToastItemProps) {
    return (
        <RadixToast.Root 
            key={id} 
            className={
                `${styles.ToastRoot} flex flex-row gap-2 items-center rounded-2xl bg-${type} text-${type}-foreground p-5 py-3`
            } 
            duration={duration} 
            onOpenChange={(open) => { !open && onOpenChange(id);}}
        >	
            {
                (
                    type === "info" && <InfoIcon className="w-5 h-5" />
                ) || (
                    type === "success" && <CheckCircle2Icon className="w-5 h-5" />
                ) || (
                    type === "warning" && <AlertTriangleIcon className="w-5 h-5" />
                ) || (
                    type === "error" && <AlertCircleIcon className="w-5 h-5" />
                )
            }
            <span className="text-sm font-medium">{message}</span>
        </RadixToast.Root>
    )
}