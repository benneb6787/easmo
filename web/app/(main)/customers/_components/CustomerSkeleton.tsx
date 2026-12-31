import Spinner from "@/components/ui/Spinner";

type SkeletonProps = {
    message: string;
}
export default function CustomerSkeleton({
    message,
}: SkeletonProps) {
    return (
        <div className="w-full h-full flex items-center justify-center gap-4 flex-col cursor-default">
            <div>{message}</div>
            <Spinner />
        </div>
    )
}