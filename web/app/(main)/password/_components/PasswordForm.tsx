"use client";

import Button from "@/components/ui/Button";
import CurPasswordField from "./CurPasswordField";
import NewPasswordField from "./NewPasswordField";
import NewPasswordCheckField from "./NewPasswordCheckField";
import { useState, useEffect, useRef, useActionState } from "react";
import { changePassword } from "@/actions/auth/changePassword";
import { useToast } from "@/context/ToastContext";
import {
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    SPECIAL_CHAR_PATTERN,
} from "@/lib/password-policy";

export default function PasswordForm() {
    const { addToast } = useToast();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const curPasswordRef = useRef<HTMLInputElement>(null);
    const newPasswordRef = useRef<HTMLInputElement>(null);
    const confirmPasswordRef = useRef<HTMLInputElement>(null);
    const [state, formAction, isPending] = useActionState(changePassword, null);

    useEffect(() => {
        if (state?.ok === false) {
            if (state.errorCode === "41000005") {
                curPasswordRef.current?.focus();
            } else if (
                state.errorCode === "40000012" ||
                state.errorCode === "40000013"
            ) {
                newPasswordRef.current?.focus();
            } else if (state.errorCode === "40000011") {
                confirmPasswordRef.current?.focus();
            }
            addToast({ message: state.errorMessage, type: "error" });
        } else if (state?.ok === true) {
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            addToast({ message: "비밀번호 변경이 완료되었습니다.", type: "success" });
        }
    }, [state]);

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        if (!currentPassword) {
            e.preventDefault();
            curPasswordRef.current?.focus();
            addToast({ message: "현재 비밀번호를 입력해주세요.", type: "error" });
            return;
        }
        if (!newPassword) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({ message: "새 비밀번호를 입력해주세요.", type: "error" });
            return;
        }
        if (!confirmPassword) {
            e.preventDefault();
            confirmPasswordRef.current?.focus();
            addToast({ message: "비밀번호 확인을 입력해주세요.", type: "error" });
            return;
        }
        if (newPassword.length < PASSWORD_MIN_LENGTH) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({
                message: `새 비밀번호는 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`,
                type: "error",
            });
            return;
        }
        if (newPassword.length > PASSWORD_MAX_LENGTH) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({
                message: `새 비밀번호는 ${PASSWORD_MAX_LENGTH}자 이하여야 합니다.`,
                type: "error",
            });
            return;
        }
        if (!newPassword.match(/[a-zA-Z]/)) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({ message: "새 비밀번호는 영문을 포함해야 합니다.", type: "error" });
            return;
        }
        if (!newPassword.match(/[0-9]/)) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({ message: "새 비밀번호는 숫자를 포함해야 합니다.", type: "error" });
            return;
        }
        if (!SPECIAL_CHAR_PATTERN.test(newPassword)) {
            e.preventDefault();
            newPasswordRef.current?.focus();
            addToast({
                message: "새 비밀번호는 특수문자를 포함해야 합니다.",
                type: "error",
            });
            return;
        }
        if (newPassword !== confirmPassword) {
            e.preventDefault();
            confirmPasswordRef.current?.focus();
            addToast({
                message: "새 비밀번호와 비밀번호 확인이 일치하지 않습니다.",
                type: "error",
            });
            return;
        }
        if (currentPassword === newPassword) {
            e.preventDefault();
            curPasswordRef.current?.focus();
            addToast({
                message: "현재 비밀번호와 새 비밀번호가 동일합니다.",
                type: "error",
            });
        }
    };

    return (
        <div
            className={[
                "flex flex-col gap-2 w-full h-full",
                "md:w-1/2 md:h-auto mx-auto md:border md:rounded-md md:p-8 md:max-w-[600px]",
            ].join(" ")}
        >
            <div className="text-xl font-bold mb-4 cursor-default">비밀번호 변경</div>
            <form
                className="flex flex-col gap-2"
                action={formAction}
                onSubmit={handleSubmit}
                noValidate
            >
                <CurPasswordField
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    ref={curPasswordRef}
                />
                <NewPasswordField
                    value={newPassword}
                    onChange={setNewPassword}
                    ref={newPasswordRef}
                />
                <NewPasswordCheckField
                    newPassword={newPassword}
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    ref={confirmPasswordRef}
                />
                <Button
                    variant="solid"
                    intent="primary"
                    size="default"
                    style={{ width: "100%" }}
                    type="submit"
                    disabled={isPending}
                >
                    비밀번호 변경
                </Button>
            </form>
        </div>
    );
}