"use client";
import FieldText from "@/components/ui/FieldText";
import Button from "@/components/ui/Button";
import AlertDialog from "@/components/ui/AlertDialog";
import Dialog from "@/components/ui/Dialog";
import { useState } from "react";

export default function TestPage() {
    const [name, setName] = useState("");
    
    return (
        <div>
            <AlertDialog title="확인" description="확인하시겠습니까?" confirmText="확인요청" onConfirm={() => {
                console.log("확인");
            }}>
                <Button>확인</Button>
            </AlertDialog>

            <Dialog 
                title="확인" 
                description="확인하시겠습니까?" 
                confirmText="확인요청" 
                onConfirm={() => {
                    console.log(name);
                }} 
                onCancel={() => {
                    console.log("취소");
                }}
                content={
                    <div className="flex flex-col gap-3">
                        <label>
                            <FieldText label="이름" placeholder="이름을 입력하세요" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                        </label>
                    </div>
                }
            >
                <Button>확인</Button>
            </Dialog>
        </div>
    )
}