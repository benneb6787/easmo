"use client";

import FieldTextBox from "@/components/ui/FieldText";
import Button from "@/components/ui/Button";
import Check from "@/components/ui/Check";
import Link from "next/link";
import Separator from "@/components/ui/Separator";
import { useActionState, useEffect, useState, useRef } from "react";
import { login } from "@/actions/auth/login";
import { redirect } from "next/navigation";
import Dialog from "@/components/ui/Dialog";

export default function LoginForm() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        remember: false
    });
    const [state, formAction, isPending] = useActionState(login, null);
    const [open, setOpen] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (state && state.ok) {
            redirect("/home");
        } 
        
        setOpen(state && state.ok === false ? true : false);
    }, [state]);

    const focusEmail = () => {
        requestAnimationFrame(() => {
            emailRef.current?.focus();
        });
    }

    const focusPassword = () => {
        requestAnimationFrame(() => {
            passwordRef.current?.focus();
        });
    }

    useEffect(() => {
        focusEmail();
    }, []);

    return (
        <>
            <form 
                className=" flex flex-col gap-6 w-full min-w-94 max-w-112 border rounded-md p-6" 
                action={formAction}
            >
                <FieldTextBox 
                    ref={emailRef} 
                    type="email" 
                    autoComplete="email" 
                    placeholder="이메일을 입력해주세요." 
                    label="아이디" 
                    required 
                    name="email" 
                    value={formData.email} 
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <FieldTextBox 
                    ref={passwordRef} 
                    type="password" 
                    placeholder="비밀번호를 입력해주세요." 
                    label="비밀번호" 
                    required 
                    name="password" 
                    value={formData.password} 
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <Button 
                    type="submit" 
                    intent="primary" 
                    disabled={isPending}
                >
                    로그인
                </Button>
                <Separator />
                <div className="flex justify-between">
                    <Check 
                        text="로그인 상태 유지" 
                        isChecked={formData.remember} 
                        name="remember" 
                        onCheckedChange={(checked : boolean) => setFormData({ ...formData, remember: checked })}
                    />
                    <div className="flex justify-end gap-4">
                        <Link 
                            href="/forgot-password" 
                            className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
                        >
                            비밀번호 찾기
                        </Link>
                        <Separator direction="vertical" />
                        <Link 
                            href="/register" 
                            className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
                        >
                            회원가입
                        </Link>
                    </div>        
                </div>
            </form>
            <Dialog
                open={open}
                title="로그인 실패"
                description={state?.ok === false ? state.errorMessage : ""}
                onConfirm={() => {
                    setOpen(false)
                    focusPassword();
                }}
            />
        </>
    );
}