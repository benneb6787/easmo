"use client";
import { CompanyListColumnsData } from "@/types/Company";
import { CustomerInfo } from "@/types/Customer";
import SettingFieldContext from "./SettingFieldContext";
import FieldText from "@/components/ui/FieldText";
import FieldNumber from "@/components/ui/FieldNumberText";
import FieldCombo from "@/components/ui/FieldCombo";
import FieldCheck from "@/components/ui/FieldCheck";
import ScrollArea from "@/components/ui/ScrollArea";
import { useState, useEffect, useCallback, useRef } from "react";
import "./CustomerForm.css";

type CustomerInfoProps = {
    companyListColumns: CompanyListColumnsData;
    customer: CustomerInfo;
    readOnly: boolean;
    scrollTop: number;
    changeScrollTop: (scrollTop: number) => void;
    onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
    children: React.ReactNode;
}

export default function CustomerForm({ 
    companyListColumns, 
    customer,
    readOnly,
    scrollTop,
    changeScrollTop,
    onSubmit,
    children
}: CustomerInfoProps) {
    // console.log("changeScrollTop", changeScrollTop);
    const [customerData, setCustomerData] = useState<CustomerInfo>(customer);
    const coreFields = companyListColumns.fields.filter((field) => field.storageKind === "CORE");
    const consentFiels = companyListColumns.fields.filter((field) => field.storageKind === "CONSENT");
    const nonCoreFields = companyListColumns.fields.filter((field) => field.storageKind !== "CORE" && field.storageKind !== "CONSENT");
    const usedConsentFields = consentFiels.filter((field) => Object.keys(customerData).includes(field.fieldKey));
    const usedNonCoreFields = nonCoreFields.filter((field) => Object.keys(customerData).includes(field.fieldKey));
    const selectedFieldsKeys = usedNonCoreFields.map((field) => field.fieldKey);

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const onScroll = useCallback(() => {
        if (scrollAreaRef.current) {
            changeScrollTop(scrollAreaRef.current.scrollTop);
        }
    }, []);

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
        if(scrollTop > 0) {
            scrollAreaRef.current?.scrollTo({
                top: scrollTop
            });
        }
        setCustomerData(customer);
    }, []);

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <ScrollArea 
                className="customer-form-scroll min-h-0 flex-1" 
                ref={scrollAreaRef}
                onScroll={onScroll}
            >
                <form
                    className="flex min-h-full w-full flex-col gap-2 p-4"
                    onSubmit={onSubmit}
                >
                    <div className="text-base font-bold cursor-default">기본 정보</div>
                    <div className="flex flex-col flex-wrap gap-2 mb-4">
                        {
                            coreFields.map((field) => (                    
                                <FieldText 
                                    key={field.fieldKey} 
                                    name={field.fieldKey}
                                    label={field.label}
                                    defaultValue={customerData[field.fieldKey]}
                                    required={field.isFixed || field.fieldKey === "name"}
                                    readOnly={readOnly}
                                    type={field.fieldKey === "email" ? "email" : "text"}
                                />

                            ))
                        }
                    </div>
                    <div className="flex justify-between">
                        <div className="text-base font-bold cursor-default">부가 정보</div>
                        {
                            !readOnly && (
                                <SettingFieldContext 
                                    fields = {nonCoreFields}
                                    selectedCodes = {selectedFieldsKeys}
                                    onSelectedFieldsChange = {handleSelectedFieldsChange}
                                />
                            )
                        }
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
                                        name={field.fieldKey}
                                        defaultValue={customerData[field.fieldKey]} 
                                        readOnly={readOnly}
                                        className="flex-0 basis-[calc(50%-8px)]"
                                    />
                                ) : field.dataType === "NUMBER" ? (
                                    <FieldNumber 
                                        key={field.fieldKey} 
                                        label={field.label} 
                                        name={field.fieldKey}
                                        defaultValue={customerData[field.fieldKey]} 
                                        readOnly={readOnly}
                                        className="flex-0 basis-[calc(50%-8px)]" 
                                    />
                                ) : field.dataType === "ENUM" ? (
                                    <FieldCombo 
                                        key={field.fieldKey} 
                                        label={field.label} 
                                        name={field.fieldKey}
                                        disabled={readOnly}
                                        items={field.options?.map((option) => ({ code: option.code, value: option.label })) || []} 
                                        defaultValue={customerData[field.fieldKey]} 
                                        className="flex-0 basis-[calc(50%-8px)]" 
                                    />
                                ) : field.dataType === "BOOLEAN" ? (
                                    <FieldCheck 
                                        key={field.fieldKey} 
                                        label={field.label} 
                                        name={field.fieldKey}
                                        isChecked={customerData[field.fieldKey] === "true"} 
                                        disabled={readOnly}
                                        className="flex-0 basis-[calc(50%-8px)]" 
                                    />
                                ) : null
                            ))
                        }
                        {
                            usedNonCoreFields.length === 0 && (
                                <div className="flex-0 basis-[calc(50%-8px)]">
                                    <p className="text-sm text-gray-500">부가 정보가 없습니다.</p>
                                </div>
                            )
                        }
                    </div>
                    <div className="text-base font-bold cursor-default">채널 별 수신 동의</div>
                    <div className={[
                        "flex flex-col gap-4 pb-4",
                        "md:flex-row md:flex-wrap",
                    ].join(" ")}>
                        {
                            usedConsentFields.map((field) => (                    
                                <FieldCombo 
                                    key={field.fieldKey} 
                                    label={field.label} 
                                    name={field.fieldKey}
                                    disabled={readOnly}
                                    items={field.options?.map((option) => ({ code: option.code, value: option.label })) || []} 
                                    defaultValue={customerData[field.fieldKey]} 
                                    className="flex-0 basis-[calc(50%-8px)]" 
                                />
                            ))
                        }
                    </div>
                    {children}
                </form>
            </ScrollArea>
        </div>
    );
}