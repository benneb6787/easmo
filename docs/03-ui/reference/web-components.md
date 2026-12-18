# Web 공통 컴포넌트 (`web/components`)

- 문서 ID: `UI-REF-COMP`
- 기준 경로: `web/components/`
- 스타일 토큰: [DESIGN-02 §8](../design-system/DESIGN-02-color-system.md) (`web/app/globals.css`)
- 스모크 페이지: `web/app/(main)/test/**`

## 1. 디렉터리 구조

```text
web/components/
  constants/
    focus-styles.ts     # 키보드 포커스 outline · 입력 border 포커스
  layout/               # COMMON-01 셸
  ui/                   # 폼·버튼·다이얼로그 등
```

## 2. `constants/focus-styles.ts`

| export | 용도 |
|--------|------|
| `focusVisibleOutlineBase` | 버튼 등 — 클릭 시 링 숨김, `:focus-visible` outline |
| `focusVisibleOutlinePrimary` … `Sidebar`, `Destructive` | intent/영역별 outline 색 |
| `focusVisibleInputBorder` | 입력 — `border-input-focus` (ring 미사용) |

[DESIGN-07](../design-system/DESIGN-07-component-styles.md) §10–§11

## 3. `layout/`

| 파일 | 역할 |
|------|------|
| `MainLayout.tsx` | Sidebar + 콘텐츠 열, Mobile Drawer `inert` |
| `Sidebar.tsx` | 로고·`SidebarNav`·`ProfileMenu`, `md` 아이콘 레일 / `lg` 확장 |
| `SidebarNav.tsx` | 메뉴 그룹·활성 `aria-current` |
| `ProfileMenu.tsx` | 프로필 버튼·팝오버 메뉴 |
| `MobileSidebar.tsx` | `md` 미만 헤더 + Drawer 상태 |
| `MobileHeader.tsx` | 햄버거 + 프로필 |
| `MobileDrawer.tsx` | 전체 화면 네비 |
| `Header.tsx` | 콘텐츠 열 보조 헤더(플레이스홀더, `md+`) |
| `Breadcrumb.tsx` | **플레이스홀더** — 화면별 Breadcrumb로 교체 예정 |

상세: [COMMON-01](../common/COMMON-01-layout.md), [COMMON-03](../common/COMMON-03-sidebar.md)

## 4. `ui/` — 버튼

| 파일 | export | 설명 |
|------|--------|------|
| `Button.tsx` | `Button`, `buttonClassName` | `variant` `solid` \| `soft` \| `outline`, `intent`, `size` |
| `button-style.ts` | `buttonLooks`, `buttonSizeClasses`, types | DS-06 매트릭스 |

[DESIGN-06](../design-system/DESIGN-06-button-interaction.md)

## 5. `ui/` — 텍스트 입력 (Radix Themes)

| 파일 | 기반 | 비고 |
|------|------|------|
| `TextBox.tsx` | `TextField.Root` | `TextBox` — `type`: text, email, password, tel, url, search (`search` 시 아이콘 슬롯) |
| `NumberText.tsx` | `TextField.Root` | `type="number"` |
| `TextArea.tsx` | Themes `TextArea` | |

별도 `Input.tsx` 없음 — `TextBox` / `NumberText`가 역할 분담.

## 6. `ui/` — 필드 래퍼 (`Field` + label)

| 파일 | 조합 |
|------|------|
| `Field.tsx` | `fieldset` + `label` + `required` `*` / `sr-only (필수)`, `direction` vertical \| horizontal |
| `FieldText.tsx` | `Field` + `TextBox` |
| `FieldNumberText.tsx` | `Field` + `NumberText` |
| `FieldTextArea.tsx` | `Field` + `TextArea` |
| `FieldCombo.tsx` | `Field` + `Combo` |

`id` / `htmlFor`: `useId()`로 연동.

오류 메시지·`invalid` prop: **미구현** — [COMMON-07](../common/COMMON-07-form.md) §8 목표.

## 7. `ui/` — 선택

| 파일 | 기반 | 데이터 | 상태 |
|------|------|--------|------|
| `Combo.tsx` | `Select.Root` | `ComboItem { code, value }[]` | `defaultCode` → `defaultValue`; controlled는 `Select.Root` props로 `value`/`onValueChange` 전달 가능 (`...props`) |
| `Check.tsx` | `Checkbox` + 라벨 | `isChecked` → `defaultChecked` | 단일 |
| `RadioGroup.tsx` | `RadioGroup.Root` | `RadioGroupItem[]`, `defaultCode` | |
| `CheckGroup.tsx` | `CheckboxGroup.Root` | `CheckGroupItem[]`, `defaultCodes` | Client |

폼에서는 **controlled 전환** 권장 ([UI-COMPONENT-IMPROVEMENT-ROADMAP](../UI-COMPONENT-IMPROVEMENT-ROADMAP.md) §3).

## 8. `ui/` — 오버레이

| 파일 | 용도 | 액션 버튼 |
|------|------|-----------|
| `AlertDialog.tsx` | 확인 전용 | 취소 `soft`+`ghost`, 확인 `solid`+`primary` |
| `Dialog.tsx` | 본문 `content` 슬롯 가능 (입력 모달) | 취소 / 확인 + `onConfirm` / `onCancel` |
| `Popover.tsx` | `content`, `width` | `PopoverClose` export |

Themes `Dialog` / `AlertDialog` 래퍼. 정책: [COMMON-05](../common/COMMON-05-modal.md)

## 9. 미구현 (문서·기획만)

| 항목 | 비고 |
|------|------|
| `Toast` | 토큰은 `globals.css` 블록 5 |
| `Table` / `Pagination` 공통 | 목록 화면은 페이지 `_components` 또는 HTML 테이블 |
| `Badge` 공통 | 인라인 스타일 또는 Themes Badge 검토 |
| `Tooltip` | — |
| `input-styles.ts` | 커스텀 border 토큰 통합 시 도입 예정 |

## 10. 사용 예

```tsx
import Button from "@/components/ui/Button"
import FieldText from "@/components/ui/FieldText"
import Combo from "@/components/ui/Combo"
import AlertDialog from "@/components/ui/AlertDialog"

<FieldText label="이메일" type="email" placeholder="example@email.com" required />

<Combo items={[{ code: "a", value: "A" }]} defaultCode="a" placeholder="선택" />

<AlertDialog title="삭제" description="진행할까요?" onConfirm={() => {}}>
  <Button variant="solid" intent="destructive">삭제</Button>
</AlertDialog>
```

## 11. 관련 문서

- [UI-COMPONENT-IMPROVEMENT-ROADMAP.md](../UI-COMPONENT-IMPROVEMENT-ROADMAP.md) — 다음 작업 순서
- [COMMON-07-form.md](../common/COMMON-07-form.md)
- [development-guide.md](../../04-development/development-guide.md)