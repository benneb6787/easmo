import Text from "@/components/ui/Text";
import NumberText from "@/components/ui/NumberText";
import TextArea from "@/components/ui/TextArea";
import FieldText from "@/components/ui/FieldText";
import FieldNumberText from "@/components/ui/FieldNumberText";
import FieldTextArea from "@/components/ui/FieldTextArea";
export default function TestPage() {
    return (
        <div className="flex flex-col gap-2">
            <Text placeholder="값을 입력하세요" type="text" />
            <Text placeholder="값을 입력하세요" type="password" />
            <Text placeholder="값을 입력하세요" type="email" />
            <Text placeholder="값을 입력하세요" type="tel" />
            <Text placeholder="값을 입력하세요" type="url" />
            <Text placeholder="값을 입력하세요" type="search" />
            
            <NumberText placeholder="값을 입력하세요" />
            <TextArea placeholder="값을 입력하세요" />

            <FieldText label="텍스트" placeholder="값을 입력하세요" type="text" />
            <FieldText label="비밀번호" placeholder="값을 입력하세요" type="password" />
            <FieldText label="이메일" placeholder="값을 입력하세요" type="email" />
            <FieldText label="전화번호" placeholder="값을 입력하세요" type="tel" />
            <FieldText label="URL" placeholder="값을 입력하세요" type="url" />
            <FieldText label="검색" placeholder="값을 입력하세요" type="search" />

            <FieldNumberText label="숫자" placeholder="값을 입력하세요" required />
            <FieldTextArea label="텍스트 영역" placeholder="값을 입력하세요" required />
        </div>
    )
}