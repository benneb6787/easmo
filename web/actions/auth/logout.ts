"use server";
import { postLogout } from "@/lib/api/auth";
import { deleteSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export async function logout() {
    await postLogout();
    await deleteSession();
    redirect("/login");
}