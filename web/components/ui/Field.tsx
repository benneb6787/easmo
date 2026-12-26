export default function Field({ 
    label,
    controlId,
    required = false,
    direction = "vertical",
    className = "",
    children 
}: { 
    label: string, 
    controlId: string,
    required?: boolean,
    direction?: "vertical" | "horizontal",
    className?: string,
    children: React.ReactNode 
}) {
    return (
        <fieldset className={[
            "flex gap-2",
            direction === "horizontal" ? "flex-row items-center" : "flex-col",
            className,
        ].join(" ")}>
            <label htmlFor={controlId} className="text-sm text-foreground">
                {label} {label && " "}
                {required && (
                    <>
                        <span className="text-destructive" aria-hidden="true">*</span>
                        <span className="sr-only"> (필수)</span>
                    </>
                )}
            </label>
            {children}
        </fieldset>
    )
}