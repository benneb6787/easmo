
import Link from "next/link";
import { Fragment } from "react/jsx-runtime";

export default function Breadcrumb({ breadcrumb }: { breadcrumb: Array<{title: string, href: string}> }) {
    return (
        <header
            className={[
                "hidden h-14 shrink-0 bg-background text-lg font-bold border-b p-4 cursor-default",
                "md:block",
            ].join(" ")}
        >
            <div className="flex h-full w-full items-center justify-start">
                {breadcrumb.map((item, index) => (
                    <Fragment key={index}>
                        <Link href={item.href} className="hover:text-primary hover:underline">{item.title}</Link>
                        { index < breadcrumb.length - 1 && <span className="mx-2">/</span> }
                    </Fragment>
                ))}
            </div>
        </header>
    )
}