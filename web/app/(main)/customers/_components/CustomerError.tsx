import Link from "next/link";
import Button from "@/components/ui/Button";
import Image from "next/image";
import notFoundImage from "@/public/notFound.png";
import { ArrowRightIcon } from "lucide-react";

export default function CustomerError({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-screen gap-6">
            <Image src={notFoundImage} alt="not-found" width={300} height={300} />
            <div className="flex flex-col items-center justify-center gap-1 cursor-default">
                <p className="text-xl font-bold text-gray-500">{message}</p>
            </div>
            <Button>
                <Link href="/customers">고객 관리로 돌아가기</Link>
                <ArrowRightIcon className="w-4 h-4" />
            </Button>
        </div>
    )
}