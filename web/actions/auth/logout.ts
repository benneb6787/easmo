"use server";
import { postLogout } from "@/lib/api/auth";
import { clearSessionCookie } from "@/actions/auth/clearSession";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function logout() {
    const response = await postLogout();
    if (!response.ok) {
        return response;
    }
    await clearSessionCookie();
    revalidatePath("/", "layout");
    redirect("/login");
}