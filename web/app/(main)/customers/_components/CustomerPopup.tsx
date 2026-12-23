import Dialog from "@/components/ui/Dialog";
import FieldText from "@/components/ui/FieldText";
import Button from "@/components/ui/Button";
import ScrollArea from "@/components/ui/ScrollArea";
import { PlusIcon } from "lucide-react";
type CustomerPopupProps = {
    open: boolean;
    onClose: () => void;
    children?: React.ReactNode;
}
export default function CustomerPopup({
    open,
    onClose,
    children,
}: CustomerPopupProps) {
    return (
        <Dialog 
            open={open}
            title="고객 추가" 
            description="입력한 고객 정보에 맞게 고객을 추가합니다." 
            confirmText="추가" 
            cancelText="취소" 
            onConfirm={() => {
                onClose();
            }} 
            onCancel={() => {
                onClose();
            }}
            content={
                <div className="w-full h-[400px]">
                    <ScrollArea className="w-full h-full pr-4">
                        <div className="flex flex-col gap-5">
                            <div className="flex flex-col gap-3">
                                <div className="text-md font-bold">기본 정보</div>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객ID" placeholder="고객ID를 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                            </div>
                            <div className="flex flex-col gap-3">
                                <div className="flex justify-between items-center">
                                    <div className="text-md font-bold">부가 속성</div>
                                    <Button variant="outline" size="icon-sm">
                                        <PlusIcon className="w-4 h-4" />
                                    </Button>
                                </div>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객ID" placeholder="고객ID를 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                                <FieldText label="고객명" placeholder="고객명을 입력하세요" type="text" direction="horizontal" className="flex-1"/>
                            </div>
                        </div>
                    </ScrollArea>
                </div>
            }
        >
            {children}
        </Dialog>
    )
}