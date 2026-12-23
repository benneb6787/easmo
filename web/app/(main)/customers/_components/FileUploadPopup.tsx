import Dialog from "@/components/ui/Dialog";
import { useEffect, useState } from "react";

type FileUploadPopupProps = {
    open: boolean;
    onClose: () => void;
    children?: React.ReactNode;
}

export default function FileUploadPopup({
    open,
    onClose,
    children,
}: FileUploadPopupProps) {
    const [step, setStep] = useState<number>(1);
    
    useEffect(() => {
        if(open) {
            setStep(1);
        }
    }, [open]);

    return (
        <Dialog
            open={open}
            title="파일 업로드" 
            description="파일을 업로드하여 고객 목록을 추가합니다." 
            confirmText={step === 4 ? "완료" : "다음"} 
            cancelText={step === 1 ? "취소" : "이전"} 
            onConfirm={() => {
                if(step === 4) {
                    onClose();
                } else {
                    setStep(step + 1);
                }
            }} 
            onCancel={() => {
                if(step === 1) {
                    onClose();
                } else {
                    setStep(step - 1);
                }
            }}
            content={
                <>
                {
                    step === 1 && (
                        <div className="flex flex-col gap-3">
                            <div className="text-md font-bold">파일 선택</div>
                            <div className="flex flex-col gap-2">
                                <div className="text-sm text-gray-500">파일을 선택하세요</div>
                                
                            </div>
                            1단계
                        </div>
                    )
                }
                {
                    step === 2 && (
                        <div>
                            2단계
                        </div>
                    )
                }
                
                {
                    step === 3 && (
                        <div>
                            3단계
                        </div>
                    )
                }
                {
                    step === 4 && (
                        <div>
                            4단계
                        </div>
                    )
                }
                </>
            }
        >
            {children}
        </Dialog>
    );
}