import Popover from "@/components/ui/Popover";
import Button from "@/components/ui/Button";

export default function TestPage() {
    return (
        <div>
            <Popover 
                content={
                    <div>
                        <h1>Hello</h1>
                    </div>
                }>
                <Button>Open</Button>
            </Popover>
        </div>
    )
}