
import Button from "@/components/ui/Button";
import { PlusIcon } from "lucide-react";

export default function TestPage() {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <Button>Click me</Button>
                <Button intent="secondary">Click me</Button>
                <Button intent="success">Click me</Button>
                <Button intent="info">Click me</Button>
                <Button intent="warning">Click me</Button>
                <Button intent="destructive">Click me</Button>
                <Button intent="ghost">Click me</Button>
            </div>

            <div className="flex gap-2">
                <Button variant="outline">Click me</Button>
                <Button variant="outline" intent="secondary" >Click me</Button>
                <Button variant="outline" intent="success">Click me</Button>
                <Button variant="outline" intent="info">Click me</Button>
                <Button variant="outline" intent="warning">Click me</Button>
                <Button variant="outline" intent="destructive">Click me</Button>
                <Button variant="outline" intent="ghost">Click me</Button>
            </div>
            
            <div className="flex gap-2">
                <Button variant="soft">Click me</Button>
                <Button variant="soft" intent="secondary" >Click me</Button>
                <Button variant="soft" intent="success">Click me</Button>
                <Button variant="soft" intent="info">Click me</Button>
                <Button variant="soft" intent="warning">Click me</Button>
                <Button variant="soft" intent="destructive">Click me</Button>
                <Button variant="soft" intent="ghost">Click me</Button>
            </div>

            <div className="flex gap-2">
                <Button size="sm" variant="outline"><PlusIcon />Click me</Button>
                <Button size="default" variant="outline"><PlusIcon />Click me</Button>
                <Button size="lg" variant="outline"><PlusIcon />Click me</Button>
                <Button size="xs" variant="outline"><PlusIcon />Click me</Button>
                <Button size="icon"><PlusIcon /></Button>
                <Button size="icon-xs" variant="outline"><PlusIcon /></Button>
                <Button size="icon-sm" variant="outline"><PlusIcon /></Button>
                <Button size="icon-lg" variant="outline"><PlusIcon /></Button>
            </div>

            <div className="flex gap-2">
                <Button disabled>Click me</Button>
                <Button disabled variant="outline">Click me</Button>
                <Button disabled variant="soft">Click me</Button>
            </div>
        </div>
    )
}
