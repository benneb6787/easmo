import CustomerForm from "./CustomerForm";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";

type CustomerDetailProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function CustomerDetail({ 
    companyListColumns, 
    customer 
}: CustomerDetailProps) {
    return (
        <div className="flex flex-col h-full">
            <CustomerForm 
                companyListColumns={companyListColumns} 
                customer={customer} 
            />
        </div>
    );
}