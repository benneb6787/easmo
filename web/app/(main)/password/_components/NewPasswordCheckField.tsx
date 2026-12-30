import FieldText from "@/components/ui/FieldText";
import { forwardRef } from "react";

type NewPasswordCheckFieldProps = {
    newPassword: string;
    value: string;
    onChange: (value: string) => void;
};

const NewPasswordCheckField = forwardRef<HTMLInputElement, NewPasswordCheckFieldProps>(
    function NewPasswordCheckField({ newPassword, value, onChange }, ref) {
        return (
            <div className="flex flex-col mb-4 gap-1">
                <FieldText
                    ref={ref}
                    label="비밀번호 확인"
                    type="password"
                    placeholder="새 비밀번호를 다시 입력하세요"
                    required={true}
                    maxLength={64}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    name="confirmPassword"
                />
                {
                    value.length > 1 ? (
                        newPassword !== value ? (
                            <div className="text-destructive text-sm cursor-default">
                                새 비밀번호와 일치하지 않습니다.
                            </div>
                        ) : (
                            <div className="text-primary text-sm cursor-default">
                                새 비밀번호와 일치합니다.
                            </div>
                        )
                    ) : null
                }
            </div>
        );
    },
);

export default NewPasswordCheckField;