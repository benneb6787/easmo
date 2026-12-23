"use client";

import { useRef, useState } from "react";
import Button from "./Button";
import { CloudUploadIcon, FileIcon, XIcon } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useEffect } from "react";

type AttachFileProps = React.ComponentProps<"input"> & {
    initialFiles?: File[];
    accept?: string;
    multiple?: boolean;
    onFilesChange?: (files: File[]) => void;
}

const checkAllowedExtensions = (allowedExtensions: string[], file: File) => {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    return fileExtension && allowedExtensions.includes(fileExtension) ? true : false;;
}

export default function AttachFile({
    initialFiles = [],
    accept = "*/*",
    multiple = false,
    onFilesChange,
    ...props
}: AttachFileProps) {
    const { addToast } = useToast();

    const inputRef = useRef<HTMLInputElement>(null);
    const allowedExtensions = accept.split(",").map((ext) => ext.trim().toLowerCase().replace(".", ""));
    const [files, setFiles] = useState<File[]>(initialFiles);
    const [isDragging, setIsDragging] = useState(false);

    // 파일 목록 추가
    const addFiles = (newFiles: File[]) => {
        const allowedFiles = newFiles.filter((file) => checkAllowedExtensions(allowedExtensions, file));
        if(allowedFiles.length > 0) {
            setFiles((prev) => [...prev, ...allowedFiles]);
        } else {
            addToast({
                message: "이 파일 확장자는 허용되지 않습니다.",
                type: "error",
            });
        }
    };

    const changeFiles = (newFiles: File[]) => {
        const allowedFiles = newFiles.filter((file) => checkAllowedExtensions(allowedExtensions, file));
        if(allowedFiles.length > 0) {
            setFiles(allowedFiles);
        } else {
            addToast({
                message: "이 파일 확장자는 허용되지 않습니다.",
                type: "error",
            });
        }
    };
    
    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    // 파일 선택
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(!multiple) {
            changeFiles(Array.from(e.target.files ?? []));
        } else {
            addFiles(Array.from(e.target.files ?? []));
        }
        e.target.value = "";
    };

    // Drag Over
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    // Drag Leave
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    // Drop
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        if(!multiple) {
            changeFiles(droppedFiles);
        } else {
            addFiles(droppedFiles);
        }
    };

    useEffect(() => {
        if(onFilesChange) {
            onFilesChange(files);
        }
    }, [files]);

    return (
        <>
            <div 
                className={[
                    "flex flex-col gap-2 border-2 border-input border-dashed rounded-md p-6",
                    isDragging ? "bg-secondary-hover" : "bg-transparent",
                ].join(" ")}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    hidden
                    accept={accept}
                    multiple = {multiple}
                    onChange={handleFileChange}
                    {...props}
                />

                <div className={[
                    "flex flex-col items-center justify-center gap-4",
                    isDragging ? "pointer-events-none" : "",
                ].join(" ")}>
                    <CloudUploadIcon className="w-6 h-6 text-primary" />
                    <div className="text-sm">
                        파일을 드래그하거나 첨부 버튼을 눌러주세요.
                    </div>
                    <Button 
                        variant="solid"
                        size="sm"
                        onClick={() => inputRef.current?.click()}
                        className="w-24"
                    >
                        {multiple ? "파일 추가" : "파일 선택"}
                    </Button>
                </div>
            </div>
            
            {
                files.map((file, index) => (
                    <div 
                        className={[
                            "flex items-center justify-between gap-2 border-2 border-input border-dashed rounded-md p-2 cursor-default"
                        ].join(" ")} 
                        key={`${file.name}-${index}`}
                    >
                        <div className="flex items-center gap-2">
                            <FileIcon className="w-4 h-4" />
                            {file.name}
                        </div>
                        <Button
                            variant="soft"
                            size="icon-sm"
                            onClick={() => removeFile(index)}
                        >
                            <XIcon className="w-4 h-4" />
                        </Button>
                    </div>
                ))
            }
        </>
    );
}