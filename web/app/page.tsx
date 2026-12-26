import { loadAppSessionFromApi } from "@/lib/auth/app-session";
import { loginRedirectPath } from "@/lib/auth/login-redirect";
import { redirect } from "next/navigation";

export default async function Home() {
  const { session, clearSessionCookie } = await loadAppSessionFromApi();
  if (session) {
    redirect("/home");
  }
  redirect(loginRedirectPath(clearSessionCookie ?? false));
}