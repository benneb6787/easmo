import Popover from "@/components/ui/Popover";
import Button from "@/components/ui/Button";
import { UserPlusIcon, UploadIcon } from "lucide-react";
import { useRouter } from "next/navigation";
type AddCustomerContextProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function AddCustomerContext({
    open,
    onOpenChange,
}: AddCustomerContextProps) {
    const router = useRouter();

    const handleAddCustomer = () => {
        router.push("/customers/new");
    }

    const handleUploadFile = () => {
        router.push("/customers/upload");
    }

    return (
        <Popover
            width="140px"
            open={open}
            onOpenChange={onOpenChange}
            content={
                <div className="flex flex-col gap-2">
                    <Button 
                        variant="outline" 
                        intent="ghost" 
                        size="sm" 
                        align="left" 
                        className="border-none"
                        onClick={handleUploadFile}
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
                        onClick={handleAddCustomer}
                    >
                        <UserPlusIcon />
                        고객 추가
                    </Button>
                </div>
            }>
            <Button 
                variant="solid" 
                size="sm" 
            >
                <UserPlusIcon />
                고객 등록
            </Button>
        </Popover>
    )
}