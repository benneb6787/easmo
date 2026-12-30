import Link from "next/link";
import Button from "@/components/ui/Button";
import Image from "next/image";
import notFoundImage from "@/public/notFound.png";
import { ArrowRightIcon } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center h-screen gap-6">
            <Image src={notFoundImage} alt="not-found" width={300} height={300} />
            <div className="flex flex-col items-center justify-center gap-1 cursor-default">
                <h1 className="text-6xl font-bold text-primary">404</h1>
                <p className="text-xl font-bold text-gray-500">고객 정보를 찾을 수 없어요</p>
                <p className="text-sm text-center text-gray-500">요청하신 고객 정보가 존재하지 않거나<br />이동되었을 수 있습니다</p>
            </div>
            <Button>
                <Link href="/customers">고객 관리로 돌아가기</Link>
                <ArrowRightIcon className="w-4 h-4" />
            </Button>
        </div>
    )
}