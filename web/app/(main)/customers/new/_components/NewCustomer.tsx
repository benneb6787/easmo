"use client";

import CustomerForm from "../../_components/CustomerForm";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import Button from "@/components/ui/Button";

import { useContext } from "react";
import { AppSessionContext } from "@/context/AppSessionProvider";
import { forbidden } from "next/navigation";
import { useCustomerFormSubmit } from "../../_hooks/useCustomerFormSubmit";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type NewCustomerProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function NewCustomer({
    companyListColumns,
    customer,
}: NewCustomerProps) {
    const session = useContext(AppSessionContext);
    const router = useRouter();
    const [customerData, setCustomerData] = useState<CustomerInfo>(customer);
    const { isLoading, onSubmit, onCancel } = useCustomerFormSubmit("create", undefined);
    const [isPending, startTransition] = useTransition();
    if(!session) {
        return <></>;
    }
    
    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";
    if(!isCompanyAdmin) {
        forbidden();
    }


    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        const result = await onSubmit(e);
        if(result) {
            startTransition(() => {
                router.replace(`/customers/${result.id}`);
            });
        }
    }

    return (
        <CustomerForm
            companyListColumns={companyListColumns}
            customerData={customerData}
            setCustomerData={setCustomerData}
            readOnly={isLoading}
            onSubmit={handleSubmit}
        >
            {
                isCompanyAdmin && (
                    <div className="mt-auto flex min-h-10 justify-end gap-2">
                        <Button
                            disabled={isLoading || isPending}
                            variant="solid"
                            intent="ghost"
                            className="flex-1 md:max-w-[140px] md:hidden"
                            type="button"
                            onClick={onCancel}
                        >
                            뒤로가기
                        </Button>
                        <Button
                            disabled={isLoading || isPending}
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