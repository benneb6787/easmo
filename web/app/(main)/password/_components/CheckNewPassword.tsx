import {
    PASSWORD_MIN_LENGTH,
    SPECIAL_CHAR_PATTERN,
} from "@/lib/password-policy";
import { CircleCheckIcon, CircleIcon } from "lucide-react";

type NewPasswordStrength = {
    length: boolean;
    alphabet: boolean;
    number: boolean;
    special: boolean;
};

const displayStrength = {
    length: "8자 이상",
    alphabet: "영문 포함",
    number: "숫자 포함",
    special: "특수문자 포함",
} as const;

function assessNewPasswordStrength(value: string): NewPasswordStrength {
    return {
        length: value.length >= PASSWORD_MIN_LENGTH,
        alphabet: /[a-zA-Z]/.test(value),
        number: /[0-9]/.test(value),
        special: SPECIAL_CHAR_PATTERN.test(value),
    };
}

export default function CheckNewPassword({ value }: { value: string }) {
    const passwordStrength = assessNewPasswordStrength(value);
    const checkCnt = Object.values(passwordStrength).filter(Boolean).length;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
                {value.length > 1 &&
                    Array.from({ length: checkCnt }).map((_, index) => (
                        <div
                            key={"bar-filled-" + index}
                            className="bg-primary w-full h-2 rounded-md cursor-default"
                        />
                    ))}
                {value.length > 1 &&
                    Array.from({ length: 4 - checkCnt }).map((_, index) => (
                        <div
                            key={"bar-empty-" + index}
                            className="bg-input w-full h-2 rounded-md cursor-default"
                        />
                    ))}
            </div>
            <div className="flex flex-col">
                {value.length > 1 &&
                    (Object.keys(displayStrength) as (keyof typeof displayStrength)[]).map(
                        (key) => (
                            <div
                                key={key}
                                className={[
                                    "flex flex-row gap-2 text-sm font-medium cursor-default",
                                    passwordStrength[key] ? "text-primary" : "text-input",
                                ].join(" ")}
                            >
                                {passwordStrength[key] ? (
                                    <CircleCheckIcon className="w-4 h-4" />
                                ) : (
                                    <CircleIcon className="w-4 h-4" />
                                )}
                                {displayStrength[key]}
                            </div>
                        ),
                    )}
            </div>
        </div>
    );
}