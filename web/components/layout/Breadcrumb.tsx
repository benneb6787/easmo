import Link from "next/link";

export default function Breadcrumb() {
    return (
        <div className="flex items-center gap-2">
            <Link href="/">/Home</Link>
            <Link href="/about">/About</Link>
            <Link href="/contact">/Contact</Link>
        </div>
    );
}