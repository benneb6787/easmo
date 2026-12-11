export default function Header() {
    return (
        <header
            className={[
                "hidden h-14 bg-background",
                "md:block",
            ].join(" ")}
        >
            <div className="flex h-full w-full items-center justify-between px-4">
                Header
            </div>
        </header>
    )
}