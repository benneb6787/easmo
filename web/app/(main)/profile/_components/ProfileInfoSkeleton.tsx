import Separator from "@/components/ui/Separator";
import Skeleton from "@/components/ui/Skeleton";

export default function ProfileInfoSkeleton() {
    return (
        <div
            className="flex flex-col gap-4 cursor-default animate-pulse"
            aria-busy="true"
            aria-label="프로필 정보 불러오는 중"
        >
            <div className="flex flex-col gap-2">
                <Skeleton>
                    <div className="text-lg font-bold">개인 정보</div>
                </Skeleton>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-row items-center gap-2">
                        <Skeleton className="w-10 shrink-0">
                            <div className="text-sm font-bold">이름</div>
                        </Skeleton>
                        <Skeleton className="w-32">
                            <div className="text-sm">이름</div>
                        </Skeleton>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        <Skeleton className="w-12 shrink-0">
                            <div className="text-sm font-bold">이메일</div>
                        </Skeleton>
                        <Skeleton className="w-48 max-w-full">
                            <div className="text-sm">이메일</div>
                        </Skeleton>
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        <Skeleton className="w-10 shrink-0">
                            <div className="text-sm font-bold">역할</div>
                        </Skeleton>
                        <Skeleton className="w-24">
                            <div className="text-sm">역할</div>
                        </Skeleton>
                    </div>
                </div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
                <Skeleton>
                    <div className="text-lg font-bold">회사 정보</div>
                </Skeleton>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-row items-center gap-2">
                        <Skeleton className="w-16 shrink-0">
                            <div className="text-sm font-bold">회사 이름</div>
                        </Skeleton>
                        <Skeleton className="w-40 max-w-full">
                            <div className="text-sm">회사 이름</div>
                        </Skeleton>
                    </div>
                </div>
            </div>
        </div>
    );
}