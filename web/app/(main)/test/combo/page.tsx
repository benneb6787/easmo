import Combo from "@/components/ui/Combo";
import FieldCombo from "@/components/ui/FieldCombo";
export default function TestPage() {
    const items = [
        { code: "1", value: "Option 1" },
        { code: "2", value: "Option 2" },
        { code: "3", value: "Option 3" },
        { code: "4", value: "Option 4" },
        { code: "5", value: "Option 5" },
        { code: "6", value: "Option 6" },
        { code: "7", value: "Option 7" },
        { code: "8", value: "Option 8" },
        { code: "9", value: "Option 9" },
        { code: "10", value: "Option 10" },
        { code: "11", value: "Option 11" },
        { code: "12", value: "Option 12" },
        { code: "13", value: "Option 13" },
        { code: "14", value: "Option 14" },
        { code: "15", value: "Option 15" },
        { code: "16", value: "Option 16" },
        { code: "17", value: "Option 17" },
        { code: "18", value: "Option 18" },
        { code: "19", value: "Option 19" },
        { code: "20", value: "Option 20" },
    ]
    return (
        <div>
            <div className="flex flex-col gap-2">
                <Combo items={items} maxWidth="200px"/>
                <FieldCombo items={items} defaultCode="1" label="Combo" />
            </div>
            
        </div>
    )
}