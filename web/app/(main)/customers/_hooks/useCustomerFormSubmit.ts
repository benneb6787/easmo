import { CustomerInfo } from "@/types/Customer";
import { useToast } from "@/context/ToastContext";
import { useState } from "react";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useRouter } from "next/navigation";

type Mode = "create" | "update";
export const useCustomerFormSubmit = (mode: Mode, customerId: string | undefined) => {
    const apiFetch = useApiFetch();
    const { addToast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries()) as CustomerInfo;
        try {
            const result = mode === "create"
                ? (await apiFetch<CustomerInfo>("/api/customers", {
                    method: "POST",
                    body: JSON.stringify(data),
                })) 
                : (await apiFetch<CustomerInfo>(`/api/customers/${customerId}`, {
                    method: "PATCH",
                    body: JSON.stringify(data),
                }));
    
            
            if(result.ok) {
                if(mode === "create") {
                    addToast({
                        message: "고객 추가에 성공했습니다.",
                        type: "success",
                    });
                } else {
                    addToast({
                        message: "고객 정보가 변경되었습니다.",
                        type: "success",
                    })
                }
                return result.data;
            } 
        } catch (error) {
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    }

    const onCancel = () => {
        router.back();
    }

    return {
        isLoading,
        onSubmit,
        onCancel
    }
}