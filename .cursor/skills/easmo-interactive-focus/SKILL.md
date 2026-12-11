---
name: easmo-interactive-focus
description: >-
  Applies EASMO keyboard focus styles when adding or editing interactive UI in
  the web app (button, link, icon button, menu item, tab trigger, custom
  clickable). Imports from web/components/constants/focus-styles.ts. Use when
  creating components under web/components, layout chrome, forms controls, or
  when the user mentions focus-visible, Tab focus, or accessibility focus ring.
---

# EASMO 인터랙티브 포커스

`web/components/**`에 **키보드로 포커스 가능한** 요소를 추가·수정할 때 이 스킬을 따른다. DS-07, `docs/03-ui/design-system/DESIGN-07-component-styles.md` §11.

## 필수 import

```ts
import {
  focusVisibleOutlineBase,
  focusVisibleOutlinePrimary,
  focusVisibleOutlineSidebar,
  focusVisibleOutlineAccent,
  focusVisibleOutlineSecondary,
  focusVisibleOutlineDestructive,
  focusVisibleInputBorder,
} from "@/components/constants/focus-styles"
```

정의 파일: `web/components/constants/focus-styles.ts`

## 어떤 상수를 쓸지

| 요소 | 상수 |
|------|------|
| `Button` 컴포넌트 본체 | `focusVisibleOutlineBase` + `button-style.ts`의 `focus-visible:outline-*-focus/50` |
| 사이드바·모바일 헤더/드로어 | `focusVisibleOutlineSidebar` |
| 프로필·팝오버 메뉴 항목 | `focusVisibleOutlinePrimary` |
| 주 액션·일반 CTA 링크/버튼 | `focusVisibleOutlinePrimary` |
| 보조·중립 | `focusVisibleOutlineSecondary` |
| 강조(아바타 등) | `focusVisibleOutlineAccent` |
| 위험 액션 | `focusVisibleOutlineDestructive` |
| `Input` / `TextArea` / 콤보 트리거 | `focusVisibleInputBorder` (border 1px만, outline 스택 아님) |

## className 적용 예

줄바꿈·`{ }` 규칙: **`easmo-classname-format`** 스킬.

```tsx
<button
  type="button"
  className={[
    "inline-flex items-center p-2 rounded-md border border-transparent",
    "hover:bg-sidebar-accent",
    "lg:ml-2 lg:px-3",
    focusVisibleOutlineSidebar,
  ].join(" ")}
>
```

커스텀 `Button`이면 `Button.tsx` 패턴을 재사용하고, 한 번 더 outline 상수를 붙이지 않는다.

## 구현 체크리스트

작업 마무리 전 확인:

- [ ] `focus-styles.ts`에서 역할에 맞는 상수 import
- [ ] `className`에 상수 포함 (`border border-transparent` 등 레이아웃용 border 1px 유지)
- [ ] **`outline-none`으로 키보드 링을 막지 않음** (클릭만 할 때는 `:focus-visible` 없음 → `outline-transparent` 유지)
- [ ] **`ring-*` / `focus-visible:border-2` 사용 안 함** (border 두께 변경 → UI 흔들림)
- [ ] **`focus:`만 쓰지 않음** — 포커스 색은 `focus-visible:` 계열 (클릭 시 링 숨김)
- [ ] 포커스 스타일을 **포커스 받는 요소**(`button`, `a`, `Link`)에 적용 (내부 `div`에만 붙이지 않음)

## 전역 fallback

`web/app/globals.css`의 `@layer base * { outline-primary-focus/50 }`는 **별도 설정 없는** 요소용 기본 outline 색이다. 명시적 컴포넌트는 위 상수로 덮어쓴다.

## 안티 패턴

```txt
outline-none focus-visible:outline-2   // outline-solid 없으면 안 보일 수 있음
focus-visible:border-2 border-*-focus  // 포커스 시 레이아웃 시프트
ring-2 focus-visible:ring-*            // DS-07 금지
focus:border-accent-focus              // 마우스 클릭에도 링 표시
```

## 참고 구현

- `web/components/ui/Button.tsx`
- `web/components/ui/variants/button-style.ts`
- `web/components/layout/SidebarNav.tsx`
- `web/components/layout/ProfileMenu.tsx`