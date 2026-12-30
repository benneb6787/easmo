# 공통 UI 컴포넌트 — 현황 및 로드맵

**컴포넌트 목록·API:** [reference/web-components.md](./reference/web-components.md) (`web/components/` 기준).

검증: `web/app/(main)/test/{button,combo,check,radio,text,popover,dialog}/`

---

## 1. 스타일 기준

| 항목 | 위치 |
|------|------|
| 토큰 | `web/app/globals.css` — [DS-02](./design-system/DESIGN-02-color-system.md) §8 |
| Theme | `(main)/layout.tsx` — `accentColor="green"` `grayColor="olive"` |
| 포커스 | `web/components/constants/focus-styles.ts` |
| 버튼 | `web/components/ui/button-style.ts` — [DS-06](./design-system/DESIGN-06-button-interaction.md) |

---

## 2. 구현 요약

### `layout/` (9)

`MainLayout`, `Sidebar`, `SidebarNav`, `ProfileMenu`, `MobileSidebar`, `MobileHeader`, `MobileDrawer`, `Header`(placeholder), `Breadcrumb`(placeholder)

### `ui/` (16)

- **버튼:** `Button`, `button-style.ts`
- **입력:** `TextBox`, `NumberText`, `TextArea`
- **필드:** `Field`, `FieldText`, `FieldNumberText`, `FieldTextArea`, `FieldCombo`
- **선택:** `Combo`, `Check`, `RadioGroup`, `CheckGroup`
- **오버레이:** `Dialog`, `AlertDialog`, `Popover` (+ `PopoverClose`)

### `constants/` (1)

`focus-styles.ts`

---

## 3. 원칙

1. Radix **Themes** 프리미티브 + 앱 `globals.css` 토큰.
2. `shadow-*` / Tailwind `ring-*` 금지 ([DS-07](./design-system/DESIGN-07-component-styles.md) §10).
3. 선택·체크·라디오는 당분간 `default*` 허용하나 **폼은 controlled로 정리** 예정.
4. `Field`는 label/required만 — 검증 메시지·`invalid`는 다음 단계.

---

## 4. 다음 작업 (우선순위)

| 순서 | 작업 |
|:---:|------|
| 1 | `Combo` / `RadioGroup` / `CheckGroup` — controlled API 일원화 (`value` 필수 패턴) |
| 2 | `Field` 확장 — `message`, `invalid`, `aria-describedby` |
| 3 | 화면별 `Breadcrumb` (레이아웃 placeholder 제거) |
| 4 | `Toast` + `COMMON-08` |
| 5 | 공통 `DataTable` / 페이지네이션 (선택) |

---

## 변경 이력

| 날짜 | 내용 |
|------|------|
| 2025-12-11 | `globals.css` 재정의 후 로드맵 초안 |
| 2025-12-11 | `web/components` 전체 반영 — reference/web-components.md 추가, 본 문서 축약 |