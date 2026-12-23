import { loadAppSessionFromApi } from "@/lib/auth/app-session";
import { loginRedirectPath } from "@/lib/auth/login-redirect";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export default async function Home() {
  return (
    <Suspense fallback={null}>
      <MainAuthenticatedShell />
    </Suspense>
  )
}

async function MainAuthenticatedShell() : Promise<React.ReactNode> {
  const { session, clearSessionCookie } = await loadAppSessionFromApi();
  if (session) {
    redirect("/home");
  }
  redirect(loginRedirectPath(clearSessionCookie ?? false));
}