"use server";
import { postLogin } from "@/lib/api/auth";
import { actionFail, actionOk } from "./result";
export async function login(_:any, formData: FormData) {
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();
    const remember = formData.get("remember")?.toString() === "true" || false;
    if (!email) {
        return actionFail("이메일을 입력해주세요.");
    } else if(!password) {
        return actionFail("비밀번호를 입력해주세요.");
    }

    try {
        const response = await postLogin({ email, password, remember });
        if (response.ok) {
            return actionOk({ data: response.data });
        } else {
            return actionFail("로그인에 실패했습니다.");
        }
    } catch (error) {
        console.error(error);
        return actionFail("로그인에 실패했습니다.");
    }
}