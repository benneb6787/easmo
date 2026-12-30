import AttachFile from "@/components/ui/AttachFile";
import Progress from "@/components/ui/Progress";
import FieldText from "@/components/ui/FieldText";
import type { CustomsFileUploadResult } from "@/types/Customer";
import { useState } from "react";
import { useApiFetch } from "@/hooks/useApiFetch";

type UploadFormStep1Props = {
    initialFile: File | null;
    csvDelimiter: string;
    changeFile: (file: File | null) => void;
    changeFileNameInfo: (fileNameInfo: CustomsFileUploadResult | null) => void;
    changeCsvDelimiter: (delimiter: string) => void;
    setIsUploading: (isUploading: boolean) => void;
}

export default function UploadFormStep1({ 
    initialFile,
    csvDelimiter,
    changeFile,
    changeFileNameInfo,
    changeCsvDelimiter,
    setIsUploading
}: UploadFormStep1Props) {
    const apiFetch = useApiFetch();
    const [progressValue, setProgressValue] = useState(initialFile ? 100 : 0);

    const actionUpload = async (file: File) => {
        const formData = new FormData()
        formData.append("file", file);
        setIsUploading(true);
        try {
            const result = await apiFetch<CustomsFileUploadResult>("/api/files/upload", {
                method: "POST",
                body: formData,
            });
            setProgressValue(50);
            if(result.ok) {
                changeFileNameInfo(result.data);
                setProgressValue(100);
            } else {
                changeFileNameInfo(null);
                setProgressValue(0);
            }
        } catch (error) {
            changeFileNameInfo(null);
            setProgressValue(0);
            console.log(error);
        } finally {
            setIsUploading(false);
        }
    }
    
    const handleFilesChange = (files: File[]) => {
        if(initialFile && initialFile.name === files[0].name 
            && initialFile.size === files[0].size
            && initialFile.lastModified === files[0].lastModified
        ) return;
        
        changeFile(files[0]);
        if(files.length > 0) {
            actionUpload(files[0]);
        } 
    };

    return (
        <div className="flex flex-col gap-2 p-4">
            <div className="text-md font-medium mb-2 cursor-default">
                고객 데이터 가져오기
            </div>
            <AttachFile
                accept=".xlsx,.csv"
                showAccept={true}
                initialFiles={initialFile ? [initialFile] : []}
                onFilesChange={handleFilesChange}
            />
            {
                initialFile && (
                    <div className="w-full">
                        <Progress value={progressValue} duration={1000} />
                    </div>
                )
            }
            {
                initialFile && initialFile.name.endsWith(".csv") && (
                    <>
                        <div className="text-md font-medium mt-8 cursor-default">
                            파일 설정
                        </div>
                        <div className="w-full">
                            <FieldText
                                label="구분자"
                                placeholder=", 또는 ; 또는 \t"
                                direction="horizontal"
                                value={csvDelimiter}
                                onChange={(e) => changeCsvDelimiter(e.target.value)}
                            />
                        </div>
                    </>
                )
            }
        </div>
    )
}