"use server";
import { postLogin } from "@/lib/api/auth";
import type { LoginResponseData } from "@/lib/api/auth";
import { ActionResult, actionOk, actionFail } from "./result";
import { revalidatePath } from "next/cache";


export async function login(
    _: ActionResult<LoginResponseData> | null,
    formData: FormData,
): Promise<ActionResult<LoginResponseData>> {
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();
    const remember = formData.get("remember")?.toString() === "true" || false;
    if (!email) {
        return actionFail("이메일을 입력해주세요.");
    } else if(!password) {
        return actionFail("비밀번호를 입력해주세요.");
    }

    const response = await postLogin({ email, password, remember });
    if (response.ok) {
        revalidatePath("/", "layout");
        return actionOk(response.data);
    } else {
        return actionFail(response.errorMessage, response.errorCode);
    }
}