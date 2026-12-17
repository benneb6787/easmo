
import FieldText from "@/components/ui/FieldText";
import CheckNewPassword from "./CheckNewPassword";
import { forwardRef } from "react";

type NewPasswordFieldProps = {
    value: string;
    onChange: (value: string) => void;
};

const NewPasswordField = forwardRef<HTMLInputElement, NewPasswordFieldProps>(
    function NewPasswordField({ value, onChange }, ref) {
        return (
            <div className="flex flex-col mb-2 gap-1">
                <FieldText
                    ref={ref}
                    label="새 비밀번호"
                    type="password"
                    placeholder="새 비밀번호를 입력하세요"
                    required={true}
                    maxLength={64}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    name="newPassword"
                />
                <CheckNewPassword value={value} />
            </div>
        );
    },
);

export default NewPasswordField;
