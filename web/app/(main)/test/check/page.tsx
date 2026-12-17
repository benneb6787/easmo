"use client";

// import { Text, Flex, Checkbox, CheckboxGroup } from "@radix-ui/themes";
import Check from "@/components/ui/Check";
import CheckGroup from "@/components/ui/CheckGroup";
export default function TestPage() {
    const items = [{code: "1", value: "Fun"}, {code: "2", value: "Serious"}, {code: "3", value: "Smart"}];
    const defaultCodes = ["1"];
    return (
        <div className="flex flex-col gap-2">
            {/* <Text as="label" size="2">
                <Flex gap="2">
                    <Checkbox defaultChecked />
                    Agree to Terms and Conditions
                    <Checkbox />
                    Agree to Terms and Conditions
                    <Checkbox disabled/>
                    Agree to Terms and Conditions
                    <Checkbox disabled defaultChecked/>
                    Agree to Terms and Conditions
                </Flex>
            </Text>
            <CheckboxGroup.Root defaultValue={["1"]}>
                <CheckboxGroup.Item value="1">Fun</CheckboxGroup.Item>
                <CheckboxGroup.Item value="2">Serious</CheckboxGroup.Item>
                <CheckboxGroup.Item value="3">Smart</CheckboxGroup.Item>
            </CheckboxGroup.Root>

            <CheckboxGroup.Root defaultValue={["1"]} disabled>
                <CheckboxGroup.Item value="1">Fun</CheckboxGroup.Item>
                <CheckboxGroup.Item value="2">Serious</CheckboxGroup.Item>
                <CheckboxGroup.Item value="3">Smart</CheckboxGroup.Item>
            </CheckboxGroup.Root> */}


            <Check isChecked={true} onCheckedChange={(checked) => console.log("clicked: " + checked)}/>
            <Check isChecked={true} text="Agree to Terms and Conditions" />
            <Check isChecked={false} text="Agree to Terms and Conditions" />
            <Check isChecked={true} disabled={true} text="Agree to Terms and Conditions" />
            <Check isChecked={false} disabled={true} text="Agree to Terms and Conditions" />

            
            <CheckGroup items={items} defaultCodes={defaultCodes} />
            <CheckGroup items={items} defaultCodes={defaultCodes} disabled={true}/>
        </div>
    )
}