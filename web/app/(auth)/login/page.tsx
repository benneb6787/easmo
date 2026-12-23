import LoginForm from "./_components/LoginForm";
import ClearSessionOnLogin from "./_components/ClearSessionOnLogin";
import Image from "next/image";
import logoImage from "@/public/logo.png";
import loginMainImage from "@/public/loginMain.png";
import { Suspense } from "react";

export default async function LoginPage() {
    return (
        <div className="flex flex-row items-center justify-center w-full h-screen">
            <Suspense fallback={null}>
                <ClearSessionOnLogin />
            </Suspense>
            <div className={[
                "relative flex flex-col items-center justify-center w-full h-full bg-background p-10",
                "md:w-1/2 "
            ].join(" ")}>
                <div className="flex items-center justify-center w-full mb-6">
                    <Image src={logoImage} alt="Logo" width={30} height={30} />
                    <span className="text-2xl font-bold text-primary cursor-default">EASMO</span>
                </div>
                <LoginForm />
            </div>
            <div className={[
                "relative w-1/2 h-full",
                "hidden md:block"
            ].join(" ")}>
                <Image src={loginMainImage} alt="Login Image" fill className="mb-4" />
            </div>
        </div>
    );
}
