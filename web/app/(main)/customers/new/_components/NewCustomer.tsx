"use client";

import CustomerForm from "../../_components/CustomerForm";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import Button from "@/components/ui/Button";

import { useContext } from "react";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { useToast } from "@/context/ToastContext";
import { ApiResult } from "@/lib/api/result";
import { useRouter, forbidden } from "next/navigation";
import { useState, useRef } from "react";

type NewCustomerProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function NewCustomer({
    companyListColumns,
    customer,
}: NewCustomerProps) {
    const router = useRouter();
    const session = useContext(AppSessionContext);
    const { addToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const scrollTopRef = useRef(0);

    if(!session) {
        return <></>;
    }

    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";
    if(!isCompanyAdmin) {
        forbidden();
    }

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries()) as CustomerInfo;
        try {
            const response = await fetch("/api/customers", {
                method: "POST",
                body: JSON.stringify(data),
            });
            const result = await response.json() as ApiResult<CustomerInfo>;
            if(result.ok) {
                addToast({
                    message: "고객 추가에 성공했습니다.",
                    type: "success",
                });
                router.push(`/customers/${result.data.id}`);
            } else {
                addToast({
                    message: result.errorMessage,
                    type: "error",
                });
            }
        } catch (error) {
            console.error(error);
            addToast({
                message: "고객 추가에 실패했습니다.",
                type: "error",
            });
        } finally {
            setIsLoading(false);
        }
    }

    const handleCancel = () => {
        router.back();
    }

    const changeScrollTop = (scrollTop: number) => {
        scrollTopRef.current = scrollTop;
    }

    return (
        <CustomerForm
            companyListColumns={companyListColumns}
            customer={customer}
            readOnly={isLoading}
            scrollTop={scrollTopRef.current ?? 0}
            changeScrollTop={changeScrollTop}
            onSubmit={handleSubmit}
        >
            {
                isCompanyAdmin && (
                    <div className="mt-auto flex min-h-10 justify-end gap-2">
                        <Button
                            disabled={isLoading}
                            variant="solid"
                            intent="ghost"
                            className="flex-1 md:max-w-[140px] md:hidden"
                            type="button"
                            onClick={handleCancel}
                        >
                            뒤로가기
                        </Button>
                        <Button
                            disabled={isLoading}
                            variant="solid"
                            intent="primary"
                            className="flex-1 md:max-w-[140px]"
                            type="submit"
                        >
                            추가
                        </Button>
                    </div>
                )
            }
        </CustomerForm>
    );
}