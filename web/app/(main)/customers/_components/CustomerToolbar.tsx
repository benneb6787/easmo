"use client";

import Button from "@/components/ui/Button";
import TextBox from "@/components/ui/TextBox";
import CustomerPopup from "./CustomerPopup";
import FileUploadPopup from "./FileUploadPopup";
import SettingColumnPopup from "./SettingColumnPopup";
import { Columns3CogIcon, UploadIcon, UserPlusIcon } from "lucide-react";
import { formatNumber } from "@/utils/number";
import Tooltip from "@/components/ui/Tooltip";
import Popover from "@/components/ui/Popover";
import { useState } from "react";

export default function CustomerToolbar({
    totalCount,
    searchKeyword,
    onSearchKeywordChange,
    // fieldPopup,
}: {
    totalCount: number;
    searchKeyword: string;
    onSearchKeywordChange: (value: string) => void;
    // fieldPopup: ReactNode;
}) {
    const [openFieldPopup, setOpenFieldPopup] = useState(false);
    const [openCustomerPopup, setOpenCustomerPopup] = useState(false);
    const [openFileUploadPopup, setOpenFileUploadPopup] = useState(false);
    const [openSettingColumnPopup, setOpenSettingColumnPopup] = useState(false);

    const handleOpenFieldPopup = () => {
        setOpenFieldPopup(true);
    }
    const handleCloseFieldPopup = () => {
        setOpenFieldPopup(false);
    }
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
    const handleOpenSettingColumnPopup = () => {
        setOpenSettingColumnPopup(true);
    }
    const handleCloseSettingColumnPopup = () => {
        setOpenSettingColumnPopup(false);
    }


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
                    <Tooltip content="컬럼 설정">
                        <Button 
                            variant="outline" 
                            size="icon-sm"
                            onClick={handleOpenSettingColumnPopup}
                        >
                            <Columns3CogIcon />
                        </Button>
                    </Tooltip>
                    <Popover
                        width="140px"
                        open={openFieldPopup}
                        onOpenChange={setOpenFieldPopup}
                        content={
                            <div className="flex flex-col gap-2">
                                <Button 
                                    variant="outline" 
                                    intent="ghost" 
                                    size="sm" 
                                    align="left" 
                                    className="border-none"
                                    onClick={handleOpenFileUploadPopup}
                                >
                                    <UploadIcon />
                                    파일 업로드
                                </Button>
                                <Button 
                                    variant="outline" 
                                    intent="ghost" 
                                    size="sm" 
                                    align="left" 
                                    className="border-none"
                                    onClick={handleOpenCustomerPopup}
                                >
                                    <UserPlusIcon />
                                    고객 추가
                                </Button>
                            </div>
                        }>
                        <Button 
                            variant="solid" 
                            size="sm" 
                            onClick={handleOpenFieldPopup}
                        >
                            <UserPlusIcon />
                            고객 등록
                        </Button>
                    </Popover>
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
            <CustomerPopup open={openCustomerPopup} onClose={handleCloseCustomerPopup} />
            <FileUploadPopup open={openFileUploadPopup} onClose={handleCloseFileUploadPopup} />
            <SettingColumnPopup open={openSettingColumnPopup} onClose={handleCloseSettingColumnPopup} />
        </div>
    )
}