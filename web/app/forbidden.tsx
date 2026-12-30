import Image from "next/image";
import notFoundImage from "@/public/notFound.png";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center h-screen gap-6">
            <Image src={notFoundImage} alt="not-found" width={300} height={300} />
            <div className="flex flex-col items-center justify-center gap-1 cursor-default">
                <h1 className="text-6xl font-bold text-primary">403</h1>
                <p className="text-xl font-bold text-gray-500">접근 권한이 없습니다.</p>
                <p className="text-sm text-center text-gray-500">요청하신 페이지에 접근할 수 없습니다</p>
            </div>
        </div>
    )
}