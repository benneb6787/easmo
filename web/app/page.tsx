import { loadAppSessionFromApi } from "@/lib/auth/app-session";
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
  const session = await loadAppSessionFromApi();
  if (session) {
    redirect("/home");
  }
  redirect("/login");
}