"use client";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import SettingFieldContext from "./SettingFieldContext";
import FieldText from "@/components/ui/FieldText";
import FieldNumber from "@/components/ui/FieldNumberText";
import FieldCombo from "@/components/ui/FieldCombo";
import FieldCheck from "@/components/ui/FieldCheck";
import ScrollArea from "@/components/ui/ScrollArea";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";

type CustomerInfoProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
}

export default function CustomerForm({ 
    companyListColumns, 
    customer
}: CustomerInfoProps) {
    const router = useRouter();

    const [customerData, setCustomerData] = useState<CustomerInfo>(customer);
    const coreFields = companyListColumns.fields.filter((field) => field.storageKind === "CORE");
    const nonCoreFields = companyListColumns.fields.filter((field) => field.storageKind !== "CORE");
    const usedNonCoreFields = nonCoreFields.filter((field) => Object.keys(customerData).includes(field.fieldKey));
    const selectedFieldsKeys = usedNonCoreFields.map((field) => field.fieldKey);

    const handleSelectedFieldsChange = useCallback((codes: string[]) => {
        const newCustomerData = { ...customerData };
        
        const addFieldKeys = codes.filter((code) => !usedNonCoreFields.some((field) => field.fieldKey === code));
        const addField = nonCoreFields.find((field) => addFieldKeys.includes(field.fieldKey));
        const removeField = usedNonCoreFields.find((field) => !codes.includes(field.fieldKey));
        
        if (addField) {
            switch(addField.dataType) {
                case "TEXT":
                    newCustomerData[addField.fieldKey] = "";
                    break;
                case "NUMBER":
                    newCustomerData[addField.fieldKey] = "0";
                    break;
                case "ENUM":
                    newCustomerData[addField.fieldKey] = addField.options?.[0]?.code || "";
                    break;
                case "BOOLEAN":
                    newCustomerData[addField.fieldKey] = "false";
                    break;
            }
        }
        if (removeField) {
            delete newCustomerData[removeField.fieldKey];
        }

        setCustomerData(newCustomerData);
    }, [customerData]);

    useEffect(() => {
        setCustomerData(customer);
    }, []);

    return (
        <ScrollArea className="flex-1">
            <div className="flex min-h-0 h-full flex-1 flex-col overflow-hidden p-4 gap-2">
                <div className="text-base font-bold">기본 정보</div>
                <div className="flex flex-col flex-wrap gap-2 mb-4">
                    {
                        coreFields.map((field) => (                    
                            <FieldText 
                                key={field.fieldKey} 
                                label={field.label}
                                value={customerData[field.fieldKey]}
                                onChange={() => {}}
                                type={field.fieldKey === "email" ? "email" : "text"}
                            />

                        ))
                    }
                </div>
                <div className="flex justify-between">
                    <div className="text-base font-bold">부가 정보</div>
                    <SettingFieldContext 
                        fields = {nonCoreFields}
                        selectedCodes = {selectedFieldsKeys}
                        onSelectedFieldsChange = {handleSelectedFieldsChange}
                    />
                </div>
                <div className={[
                    "flex flex-col gap-4 pb-4",
                    "md:flex-row md:flex-wrap",
                ].join(" ")}>
                    {
                        usedNonCoreFields.map((field) => (
                            field.dataType === "TEXT" ? (
                                <FieldText 
                                    key={field.fieldKey} 
                                    label={field.label} 
                                    defaultValue={customerData[field.fieldKey]} 
                                    className="flex-0 basis-[calc(50%-8px)]"
                                    onChange={() => {}}
                                />
                            ) : field.dataType === "NUMBER" ? (
                                <FieldNumber 
                                    key={field.fieldKey} 
                                    label={field.label} 
                                    defaultValue={customerData[field.fieldKey]} 
                                    className="flex-0 basis-[calc(50%-8px)]" 
                                    onChange={() => {}}
                                />
                            ) : field.dataType === "ENUM" ? (
                                <FieldCombo 
                                    key={field.fieldKey} 
                                    label={field.label} 
                                    items={field.options?.map((option) => ({ code: option.code, value: option.label })) || []} 
                                    defaultValue={customerData[field.fieldKey] ? customerData[field.fieldKey] : "%"} 
                                    className="flex-0 basis-[calc(50%-8px)]" 
                                    onChange={() => {}}
                                />
                            ) : field.dataType === "BOOLEAN" ? (
                                <FieldCheck 
                                    key={field.fieldKey} 
                                    label={field.label} 
                                    isChecked={customerData[field.fieldKey] === "true"} 
                                    className="flex-0 basis-[calc(50%-8px)]" 
                                    onCheckedChange={() => {}}
                                />
                            ) : null
                        ))
                    }
                </div>
                <div className="flex gap-2 mt-auto justify-end">
                    <Button
                        variant="outline"
                        className="flex-1 md:flex-0 md:basis-[20%] md:max-w-[200px]"
                        onClick={() => router.back()}
                    >
                        취소
                    </Button>
                    <Button
                        variant="solid"
                        intent="primary"
                        className="flex-1 md:flex-0 md:basis-[20%] md:max-w-[200px]"
                    >
                        변경
                    </Button>
                </div>
            </div>
        </ScrollArea>
    );
}