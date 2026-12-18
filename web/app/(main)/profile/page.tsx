import { Suspense } from "react";
import ProfileInfo from "./_components/ProfileInfo";
import ProfileInfoSkeleton from "./_components/ProfileInfoSkeleton";

export default function ProfilePage() {
    return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-4">
            <div
                className={[
                    "flex flex-col gap-2 w-full h-full",
                    "md:w-1/2 md:h-auto mx-auto md:border md:rounded-md md:p-8 md:max-w-[600px]",
                ].join(" ")}
            >   
                <Suspense fallback={<ProfileInfoSkeleton />}>
                    <ProfileInfo />
                </Suspense>
            </div>
        </div>
    );
}
