"use server";
import { postChangePassword } from "@/lib/api/auth";
import {
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    SPECIAL_CHAR_PATTERN,
} from "@/lib/password-policy";
import { actionOk, actionFail, ActionResult } from "./result";

export async function changePassword(
    _: ActionResult<null> | null,
    formData: FormData,
): Promise<ActionResult<null>> {
    const currentPassword = formData.get("currentPassword")?.toString() ?? "";
    const newPassword = formData.get("newPassword")?.toString() ?? "";
    const confirmPassword = formData.get("confirmPassword")?.toString() ?? "";

    if (!currentPassword) {
        return actionFail("현재 비밀번호를 입력해주세요.");
    }
    if (!newPassword) {
        return actionFail("새 비밀번호를 입력해주세요.");
    }
    if (!confirmPassword) {
        return actionFail("비밀번호 확인을 입력해주세요.");
    }
    if (newPassword.length < PASSWORD_MIN_LENGTH) {
        return actionFail(`새 비밀번호는 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`);
    }
    if (newPassword.length > PASSWORD_MAX_LENGTH) {
        return actionFail(`새 비밀번호는 ${PASSWORD_MAX_LENGTH}자 이하여야 합니다.`);
    }
    if (!newPassword.match(/[a-zA-Z]/)) {
        return actionFail("새 비밀번호는 영문을 포함해야 합니다.");
    }
    if (!newPassword.match(/[0-9]/)) {
        return actionFail("새 비밀번호는 숫자를 포함해야 합니다.");
    }
    if (!SPECIAL_CHAR_PATTERN.test(newPassword)) {
        return actionFail("새 비밀번호는 특수문자를 포함해야 합니다.");
    }
    if (newPassword !== confirmPassword) {
        return actionFail("새 비밀번호와 비밀번호 확인이 일치하지 않습니다.");
    }
    if (currentPassword === newPassword) {
        return actionFail("현재 비밀번호와 새 비밀번호가 동일합니다.");
    }

    try {
        const response = await postChangePassword({
            currentPassword,
            newPassword,
            confirmPassword,
        });
        if (response.ok) {
            return actionOk(null);
        }
        return actionFail(response.errorMessage, response.errorCode);
    } catch (error) {
        console.error(error);
        return actionFail("비밀번호 변경에 실패했습니다.");
    }
}