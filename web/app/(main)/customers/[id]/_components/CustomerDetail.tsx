"use client";

import CustomerForm from "../../_components/CustomerForm";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import { notFound, forbidden } from "next/navigation";
import { useContext } from "react";
import { AppSessionContext } from "@/context/AppSessionProvider";
import Button from "@/components/ui/Button";
import { useState } from "react";

import { useCustomerFormSubmit } from "../../_hooks/useCustomerFormSubmit";
type CustomerDetailProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function CustomerDetail({ 
    companyListColumns, 
    customer 
}: CustomerDetailProps) {
    const session = useContext(AppSessionContext);
    const [customerData, setCustomerData] = useState<CustomerInfo>(customer);
    const [saveRevision, setSaveRevision] = useState<number>(0);
    const { isLoading, onSubmit, onCancel } = useCustomerFormSubmit("update", customer.id);
    
    if(!session) {
        return <></>;
    }

    if(!customer || !customer.id) {
        notFound();
    }

    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";
    if(!isCompanyAdmin) {
        forbidden();
    }

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        const result = await onSubmit(e);
        if(result) {
            setCustomerData(result);
            setSaveRevision((prev) => prev + 1);
        }
    }

    return (
        <CustomerForm 
            companyListColumns={companyListColumns} 
            customerData={customerData} 
            setCustomerData={setCustomerData}
            onSubmit={handleSubmit}
            readOnly={isLoading}
            refreshKey={`${customerData.id}-${saveRevision}`}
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
                            onClick={onCancel}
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