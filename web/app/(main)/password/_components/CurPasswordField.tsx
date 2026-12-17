import FieldText from "@/components/ui/FieldText";
import { forwardRef } from "react";

type CurPasswordFieldProps = {
    value: string;
    onChange: (value: string) => void;
};

const CurPasswordField = forwardRef<HTMLInputElement, CurPasswordFieldProps>(
    function CurPasswordField({ value, onChange }, ref) {
        return (
            <div className="mb-4">
                <FieldText
                    ref={ref}
                    label="현재 비밀번호"
                    type="password"
                    placeholder="현재 비밀번호를 입력하세요"
                    required={true}
                    maxLength={64}
                    name="currentPassword"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        );
    },
);

export default CurPasswordField;