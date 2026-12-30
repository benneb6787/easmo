"use client";

import { useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import Button from "./Button";

export default function FileUpload() {
    const inputRef = useRef<HTMLInputElement>(null);
    const [files, setFiles] = useState<File | null>(null);
    
    return (
        <div 
            className={[
                "flex items-center justify-between border border-input rounded-md p-2 cursor-pointer",
                ""
            ].join(" ")} 
            onClick={() => {
                inputRef.current?.click();
            }}
        >
            <div className="text-sm ">파일을 선택해주세요.</div>

            <input
                ref={inputRef}
                type="file"
                hidden
                multiple={false}
                onChange={(e) => {
                    setFiles(e.target.files?.[0] || null);
                }}
            />`

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => inputRef.current?.click()}
            >
                <UploadIcon />
                파일 첨부
            </Button>

            
            {files && <div className="text-sm">{files.name}</div>}
        </div>
    );
}