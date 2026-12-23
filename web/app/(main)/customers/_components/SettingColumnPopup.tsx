import Dialog from "@/components/ui/Dialog";

type SettingColumnPopupProps = {
    open: boolean;
    onClose: () => void;
}
export default function SettingColumnPopup({
    open,
    onClose,
}: SettingColumnPopupProps) {
    return (
        <Dialog 
            open={open} 
            title="컬럼 설정"
            description="컬럼 설정을 할 수 있습니다."
            confirmText="저장"
            cancelText="취소"
            onConfirm={() => {
                onClose();
            }}
            onCancel={() => {
                onClose();
            }}
            content={
                <div>
                    <h1>SettingColumnPopup</h1>
                </div>
            }
        >
        </Dialog>
    )
}