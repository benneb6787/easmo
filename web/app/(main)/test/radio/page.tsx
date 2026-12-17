import RadioGroup from "@/components/ui/RadioGroup";
export default function TestPage() {
    const items = [
        { code: "1", value: "Option 1" },
        { code: "2", value: "Option 2" },
        { code: "3", value: "Option 3" },
    ]
    return (
        <div>
            <RadioGroup items={items} defaultCode="1" />

            <RadioGroup items={items} defaultCode="1" disabled={true} />
        </div>
    )
}