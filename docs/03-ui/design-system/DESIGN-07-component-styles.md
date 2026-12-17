# DS-07. Component Styles

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-07 |
| 문서명 | Component Styles |
| 목적 | 공통 UI 디자인 규칙 및 **web 구현** 기준 |
| 토큰 | `web/app/globals.css` ([DS-02 §8](./DESIGN-02-color-system.md)) |
| 인벤토리 | [web-components.md](../reference/web-components.md) |

## 2. 현재 구현 (`web/components`)

### 2.1 스타일 공통

- **버튼:** Tailwind + `ui/button-style.ts`, `focusVisibleOutlineBase`
- **입력·선택·다이얼로그:** 주로 `@radix-ui/themes` — 전역 `Theme` + CSS 변수로 톤 정렬
- **레이아웃:** Tailwind `sidebar-*`, `popover`, `focus-styles` outline

### 2.2 컴포넌트 맵

| 영역 | 파일 |
|------|------|
| constants | `focus-styles.ts` |
| layout | `MainLayout`, `Sidebar`, `SidebarNav`, `ProfileMenu`, `Mobile*`, `Header`, `Breadcrumb` |
| ui 입력 | `TextBox`, `NumberText`, `TextArea` |
| ui 필드 | `Field`, `FieldText`, `FieldNumberText`, `FieldTextArea`, `FieldCombo` |
| ui 선택 | `Combo`, `Check`, `RadioGroup`, `CheckGroup` |
| ui 액션 | `Button`, `button-style.ts` |
| ui 오버레이 | `Dialog`, `AlertDialog`, `Popover` |

`Input.tsx` 없음 → `TextBox` 계열 사용.

## 3. Input · TextArea (구현)

Radix Themes `TextField` / `TextArea`. 앱 Theme·`globals.css` 블록 2 (`input`, `input-focus`, `input-invalid`)가 Themes 필드에 간접 적용.

커스텀 native input 도입 시:

| 항목 | 클래스·토큰 |
|------|----------------|
| Border | `border-input` |
| Focus | `focusVisibleInputBorder` |
| Error | `aria-invalid:border-input-invalid` |
| 배경 | `bg-card`, `text-input-foreground` |

## 4. Select · Combo

`ui/Combo.tsx` — `Select.Root`, popper `maxHeight`, `ComboItem { code, value }`.

## 5. Checkbox · Radio

Themes `Checkbox`, `RadioGroup`, `CheckboxGroup` 래퍼. `Check`는 라벨 텍스트 포함.

## 6. Badge

공통 컴포넌트 없음. 목록 등은 `border-border` + `bg-accent` / `bg-muted` 패턴 ([CRM-01](../crm/CRM-01-customer-list.md) 테이블 상태 참고).

## 7. Card · Table · Modal

- **Card:** `bg-card`, `border-border`, `shadow-none`, `rounded-lg`
- **Table:** 페이지별 마크업; 헤더 `bg-muted/40`, 행 hover `bg-muted/30`
- **Modal:** `Dialog` / `AlertDialog` — [COMMON-05](../common/COMMON-05-modal.md)

## 8. 적용 정책

- [web-components.md](../reference/web-components.md)에 없는 UI 추가 시 문서 갱신
- 임의 hex·`gray-*` 하드코딩 지양 (`sidebar-*`, `primary` 등 시맨틱 우선)

## 9. 스타일 안티 패턴 (Shadow · Ring)

EASMO UI는 **평면 + 1px 보더**.

### 9.1 금지

`shadow-sm`~`lg`, `ring`, `ring-offset-*`, 전역 `--ring` 의존

### 9.2 대신

| 목적 | 방법 |
|------|------|
| 외곽 | `border border-border shadow-none` |
| 버튼·네비 포커스 | `focus-styles.ts` outline |
| 입력 포커스 | `focusVisibleInputBorder` |
| 오류 | `aria-invalid:border-input-invalid` / `border-destructive` |

### 9.3 className 줄바꿈

`.cursor/skills/easmo-classname-format/SKILL.md`

## 10. 공통 모듈

| 모듈 | 상태 |
|------|------|
| `constants/focus-styles.ts` | 구현 |
| `ui/button-style.ts` | 구현 |
| `constants/components/input-styles.ts` | **예정** (native/Text 커스텀 border 통합 시) |

## 11. 참고 파일

`web/components/**` 전체 — [web-components.md](../reference/web-components.md)