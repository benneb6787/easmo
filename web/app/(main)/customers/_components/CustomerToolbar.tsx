"use client";

import TextBox from "@/components/ui/TextBox";
import SettingColumnContext from "./SettingColumnContext";
import AddCustomerContext from "./AddCustomerContext";
import { formatNumber } from "@/utils/number";
import { useState, useContext, useEffect } from "react";
import { CustomerDeleteResult } from "@/types/Customer";
import type { CompanyListColumnsData } from "@/types/Company";
import { AppSessionContext } from "@/context/AppSessionProvider";
import type { AppSession } from "@/types/AppSession";
import Button from "@/components/ui/Button";
import { UserXIcon } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useApiFetch } from "@/hooks/useApiFetch";
import { useDebounce } from "@/hooks/useDebounce";

type CustomerToolbarProps = {
    totalCount: number;
    listColumns: CompanyListColumnsData;
    isDeleting: boolean;
    selectedRows: string[];
    onSearchQueryChange: (value: string) => void;
    onListColumnsChange: (listColumns: CompanyListColumnsData) => void;
    onDeleteCustomers: (isDeleting: boolean) => void;
    onRefreshCustomers: () => void;
}

export default function CustomerToolbar({
    totalCount,
    listColumns,
    isDeleting,
    selectedRows,
    onSearchQueryChange,
    onListColumnsChange,
    onDeleteCustomers,
    onRefreshCustomers,
}: CustomerToolbarProps) {
    const appSession = useContext(AppSessionContext);
    if(!appSession) {
        return null;
    }

    return <CustomerToolbarContent 
        session={appSession}
        totalCount={totalCount}
        listColumns={listColumns}
        isDeleting={isDeleting}
        selectedRows={selectedRows}
        onSearchQueryChange={onSearchQueryChange}
        onListColumnsChange={onListColumnsChange}
        onDeleteCustomers={onDeleteCustomers}
        onRefreshCustomers={onRefreshCustomers}
    />;
}

export function CustomerToolbarContent({
    session,
    totalCount,
    listColumns,
    isDeleting,
    selectedRows,
    onSearchQueryChange,
    onListColumnsChange,
    onDeleteCustomers,
    onRefreshCustomers,
}: CustomerToolbarProps & { session: AppSession }) {
    const [searchKeyword, setSearchKeyword] = useState("");
    const debouncedSearch = useDebounce(searchKeyword, 300);
    
    const [openFieldPopup, setOpenFieldPopup] = useState(false);
    const [openSettingColumnContext, setOpenSettingColumnContext] = useState(false);
    const [loadingDeleteCustomers, setLoadingDeleteCustomers] = useState(false);
    const { addToast } = useToast();
    const apiFetch = useApiFetch();
    
    const clickDeleteCustomers = () => {
        setOpenFieldPopup(false);
        setOpenSettingColumnContext(false);
        
        if(isDeleting) {
            if(selectedRows.length > 0) {
                handleDeleteCustomers(selectedRows);
            } else {
                addToast({
                    message: "삭제할 고객을 선택해주세요.",
                    type: "warning",
                });
            }
        } else {
            onDeleteCustomers(true);
        }
    }
    const clickCancelDeleteCustomers = () => {
        onDeleteCustomers(false);
    }

    const handleDeleteCustomers = async (selectedRows: string[]) => {
        if(loadingDeleteCustomers) {
            return;
        }
        try {
            setLoadingDeleteCustomers(true);
            const result = await apiFetch<CustomerDeleteResult>(`/api/customers`, {
                method: "DELETE",
                body: JSON.stringify({
                    ids: selectedRows,
                }),
            });
            
            if(result.ok) {
                const data = result.data;
                if(data.skippedIds.length === 0 && data.deletedIds.length > 0) {
                    addToast({
                        message: "고객이 삭제되었습니다.",
                        type: "success",
                    });
                    onRefreshCustomers();
                } else if(data.deletedIds.length > 0) {
                    addToast({
                        message: "일부 고객이 삭제되었습니다.",
                        type: "success",
                    });
                    onRefreshCustomers();
                } else {
                    addToast({
                        message: "존재하지 않는 고객입니다.",
                        type: "error",
                    });
                }
            } 
        } catch (error) {
            console.log(error);
        } finally {
            setLoadingDeleteCustomers(false);
            onDeleteCustomers(false);
        }
    }

    const isCompanyAdmin = session.membershipInfo.role === "COMPANY_ADMIN";
    
    useEffect(() => {
        onSearchQueryChange(debouncedSearch);
    }, [debouncedSearch]);
    
    return (
        <div className={[
            "flex flex-col gap-2 shrink-0",
            "md:flex-row md:justify-between"
        ].join(" ")}>
            <div className="flex-1 flex gap-2 flex-row justify-between flex-wrap">
                <div className="text-base font-bold p-1 cursor-default align-right text-nowrap">
                    고객수: {formatNumber(totalCount)}명
                </div>
                <div className="flex gap-2 flex-row justify-end">
                    {
                        isCompanyAdmin && (
                            <>
                                {
                                    !isDeleting && (
                                        <>
                                            <SettingColumnContext
                                                open={openSettingColumnContext}
                                                onOpenChange={setOpenSettingColumnContext}
                                                listColumns={listColumns}
                                                onListColumnsChange={onListColumnsChange}
                                                onRefreshCustomers={onRefreshCustomers}
                                            />
                                            <AddCustomerContext
                                                open={openFieldPopup}
                                                onOpenChange={setOpenFieldPopup}
                                            />
                                        </>
                                    )
                                }
                                {
                                    isDeleting && (
                                        <Button
                                            variant="solid"
                                            intent="ghost"
                                            className="flex-1 md:max-w-[140px]"
                                            size="sm"
                                            onClick={clickCancelDeleteCustomers}
                                            disabled={loadingDeleteCustomers}
                                        >
                                            취소
                                        </Button>
                                    )
                                }
                                <Button
                                    variant="solid"
                                    intent="destructive"
                                    className="flex-1 md:max-w-[140px]"
                                    size="sm"
                                    onClick={clickDeleteCustomers}
                                    disabled={loadingDeleteCustomers}
                                >
                                    {isDeleting ? <></> : <UserXIcon className="w-4 h-4" />}
                                    {isDeleting ? "삭제" : "고객 삭제"}
                                </Button>
                            </>
                        )
                    }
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
                    onChange={(e) => setSearchKeyword(e.target.value)}
                />
            </div>
        </div>
    )
}