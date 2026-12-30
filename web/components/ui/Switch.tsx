import { Switch as RadixSwitch } from "@radix-ui/themes";
import type { SwitchProps as RadixSwitchProps } from "@radix-ui/themes";

type SwitchProps = RadixSwitchProps & {
    defaultChecked?: boolean;
    checked?: boolean;
    disabled?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}

export default function Switch({
    defaultChecked,
    checked,
    disabled,
    onCheckedChange,
    ...props
}: SwitchProps) {
    return (
        <RadixSwitch 
            defaultChecked={defaultChecked} 
            checked={checked} 
            disabled={disabled}
            onCheckedChange={onCheckedChange} 
            {...props}
        />
    );
}