import Breadcrumb from "./Breadcrumb";

export default function Header() {
    return (
        <header className="hidden md:block bg-background h-14 ">
            <div className="w-full px-4 flex items-center justify-between h-full border-box">
                <Breadcrumb />
            </div>
        </header>
    );
}