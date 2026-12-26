"use client";

import CustomerForm from "../../_components/CustomerForm";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import { notFound } from "next/navigation";
import { useContext } from "react";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { useToast } from "@/context/ToastContext";
import Button from "@/components/ui/Button";
import { ApiResult } from "@/lib/api/result";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

type CustomerDetailProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function CustomerDetail({ 
    companyListColumns, 
    customer 
}: CustomerDetailProps) {
    const session = useContext(AppSessionContext);
    const { addToast } = useToast();
    const [customerData, setCustomerData] = useState<CustomerInfo>(customer);
    const [isLoading, setIsLoading] = useState(false);
    const [saveRevision, setSaveRevision] = useState<number>(0);
    const scrollTopRef = useRef(0);
    const router = useRouter();
    if(!session) {
        return <></>;
    }

    if(!customer || !customer.id) {
        notFound();
    }

    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries()) as CustomerInfo;
        try {
            const response = await fetch(`/api/customers/${customer.id}`, {
                method: "PATCH",
                body: JSON.stringify(data),
            });

            const result = await response.json() as ApiResult<CustomerInfo>;
            if(result.ok) {
                setSaveRevision((prev) => prev + 1);
                setCustomerData(result.data);
                addToast({
                    message: "고객 정보가 변경되었습니다.",
                    type: "success",
                })
            } else {
                addToast({
                    message: result.errorMessage,
                    type: "error",
                })
            }
        } catch (error) {
            addToast({
                message: "고객 정보 변경에 실패했습니다.",
                type: "error",
            })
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
            key={`${customerData.id}-${saveRevision}`}
            companyListColumns={companyListColumns} 
            customer={customerData} 
            readOnly={!isCompanyAdmin}
            scrollTop={scrollTopRef.current ?? 0}
            changeScrollTop={changeScrollTop}
            onSubmit={handleSubmit}
        >
            {
                isCompanyAdmin && (
                    <div className="flex gap-2 mt-auto justify-end">
                        <Button
                            variant="solid"
                            intent="ghost"
                            className="flex-1 md:max-w-[140px] md:hidden"
                            disabled={isLoading}
                            type="button"
                            onClick={handleCancel}
                        >
                            뒤로가기
                        </Button>
                        <Button
                            variant="solid"
                            intent="primary"
                            className="flex-1 md:max-w-[140px]"
                            type="submit"
                            disabled={isLoading}
                        >
                            변경
                        </Button>
                    </div>
                )
            }
        </CustomerForm>
    );
}