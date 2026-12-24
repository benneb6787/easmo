"use client";

import TextBox from "@/components/ui/TextBox";
import CustomerPopup from "./CustomerPopup";
import FileUploadPopup from "./FileUploadPopup";
import SettingColumnContext from "./SettingColumnContext";
import AddCustomerContext from "./AddCustomerContext";
import { formatNumber } from "@/utils/number";
import { useState, useContext } from "react";
import type { CompanyListColumnsData, ListColumnField } from "@/types/Company";
import { AppSessionContext } from "@/context/AppSessionProvider";
import type { AppSession } from "@/types/AppSession";
import type { WorkspaceRole } from "@/types/Membership";

type CustomerToolbarProps = {
    totalCount: number;
    searchKeyword: string;
    listColumns: CompanyListColumnsData;
    onSearchKeywordChange: (value: string) => void;
    onColumnFieldsChange: (fieldList: ListColumnField[]) => void;
    onListColumnsChange: (listColumns: CompanyListColumnsData) => void;
}

export default function CustomerToolbar({
    totalCount,
    searchKeyword,
    listColumns,
    onSearchKeywordChange,
    onColumnFieldsChange,
    onListColumnsChange,
}: CustomerToolbarProps) {
    const appSession = useContext(AppSessionContext);
    if(!appSession) {
        return null;
    }

    return <CustomerToolbarContent 
        session={appSession}
        totalCount={totalCount}
        searchKeyword={searchKeyword}
        listColumns={listColumns}
        onSearchKeywordChange={onSearchKeywordChange}
        onColumnFieldsChange={onColumnFieldsChange}
        onListColumnsChange={onListColumnsChange}
    />;
}

export function CustomerToolbarContent({
    session,
    totalCount,
    searchKeyword,
    listColumns,
    onSearchKeywordChange,
    onColumnFieldsChange,
    onListColumnsChange,
}: CustomerToolbarProps & { session: AppSession }) {
    const [openFieldPopup, setOpenFieldPopup] = useState(false);
    const [openCustomerPopup, setOpenCustomerPopup] = useState(false);
    const [openFileUploadPopup, setOpenFileUploadPopup] = useState(false);
    const [openSettingColumnContext, setOpenSettingColumnContext] = useState(false);

    const handleOpenCustomerPopup = () => {
        setOpenCustomerPopup(true);
    }
    const handleCloseCustomerPopup = () => {
        setOpenCustomerPopup(false);
    }
    const handleOpenFileUploadPopup = () => {
        setOpenFileUploadPopup(true);
    }
    const handleCloseFileUploadPopup = () => {
        setOpenFileUploadPopup(false);
    }

    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";
    
    return (
        <div className={[
            "flex flex-col gap-2 shrink-0",
            "md:flex-row md:justify-between"
        ].join(" ")}>
            <div className="flex-1 flex gap-2 flex-row justify-between">
                <div className="text-base font-bold p-1 cursor-default align-right">
                    고객수: {formatNumber(totalCount)}명
                </div>
                <div className="flex gap-2 flex-row justify-end">
                    {
                        isCompanyAdmin && (
                            <SettingColumnContext
                                open={openSettingColumnContext}
                                onOpenChange={setOpenSettingColumnContext}
                                listColumns={listColumns}
                                onColumnFieldsChange={onColumnFieldsChange}
                                onListColumnsChange={onListColumnsChange}
                            />
                        )
                    }
                    <AddCustomerContext
                        open={openFieldPopup}
                        onOpenChange={setOpenFieldPopup}
                        openFileUploadPopup={handleOpenFileUploadPopup}
                        openCustomerPopup={handleOpenCustomerPopup}
                    />
                </div>
            </div>
            <div className="flex justify-end">
                <TextBox 
                    placeholder="고객ID / 고객명 검색" 
                    type="search" 
                    className={
                        "w-full " +
                        "md:w-54 lg:w-64"
                    }
                    value={searchKeyword}
                    onChange={(e) => onSearchKeywordChange(e.target.value)}
                />
            </div>
            <CustomerPopup 
                open={openCustomerPopup} 
                onClose={handleCloseCustomerPopup} 
            />
            <FileUploadPopup 
                open={openFileUploadPopup} 
                onClose={handleCloseFileUploadPopup} 
            />
        </div>
    )
}