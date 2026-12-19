"use server";
import { postLogout } from "@/lib/api/auth";
import { clearSessionCookie } from "@/actions/auth/clearSession";
import { redirect } from "next/navigation";

export async function logout() {
    await postLogout();
    await clearSessionCookie();
    redirect("/login");
}