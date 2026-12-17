import { getAuthMe } from "@/lib/api/auth";
import { redirect } from "next/navigation";
export default async function Home(children: React.ReactNode) {
  const session = await getAuthMe();
  if (session.ok) {
    redirect("/home");
  } 
  redirect("/login");

  return (
      {children}
  )
}
