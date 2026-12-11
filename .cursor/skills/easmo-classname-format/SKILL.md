---
name: easmo-classname-format
description: >-
  Formats Tailwind className in EASMO web TSX: base row (categories 1–7) is one
  join line; backtick for ≤3 logical rows without conditionals; interaction/
  animation families one line each. Use in web/components or web/app.
---

# EASMO className 줄바꿈

## 표기 방식 선택

**논리 줄(row)** = `join` 배열의 **요소 하나**. import 상수(`focusVisibleOutline*`)도 1줄.

| 조건 | 표기 |
|------|------|
| 조건문 **없음** && 논리 줄 **3줄 이하** | `className={\`…\`}` (백틱 **한 덩어리**) |
| 조건문 **있음** \|\| 논리 줄 **4줄 이상** | `className={["…", …].join(" ")}` |

- 조건문: `? :`, `&&`, `cn(…)` 등 className **안** 분기.
- 매우 짧으면 `className="flex gap-2"` 만으로 충분.
- 백틱 값에 **실제 `\n` 금지**.

## 유틸 분류 (9단계) — **줄 나누기 기준**

| 순서 | 분류 | 줄 규칙 |
|------|------|---------|
| **1–7** | Layout → Alignment → Size → Spacing → Border → Background → Typography | **한 row로 묶음** (접두사 없는 유틸 전부 한 줄, **안에서만** 1→7 순서) |
| **8** | Interaction (`hover:`, `focus-visible:`, `disabled:`, `aria-*:`, `dark:`, `md:`, `lg:` …) | **접두사 family당 1 row** |
| **9** | Animation (`transition-*`, `duration-*`, …) | **family 없으면 1 row** (8번과 섞지 않음) |

`hidden` + `lg:block`처럼 **기본(1–7)과 `lg:`(8)** 는 **다른 row**.

### 예시

```tsx
className={[
  "inline-flex items-center shrink-0 w-full gap-2 p-3 rounded-md border border-transparent bg-card text-sm font-medium text-sidebar-foreground",
  "hover:bg-sidebar-accent/50",
  focusVisibleOutlineSidebar,
  "transition-colors",
  "lg:w-full lg:p-2 lg:hover:bg-sidebar-accent/50",
].join(" ")}

// 조건 → join
<Link className={[base, isActive ? active : inactive].join(" ")} />

// 기본 row만 1줄 + hover 1줄 → 논리 2줄, 조건 없음 → 백틱 가능
<Link className={`flex items-center gap-2 p-2 rounded-md border border-transparent hover:bg-sidebar-accent/50`} />
```

## 접두사 family (8번)

| family | 규칙 |
|--------|------|
| `hover:` | 한 row |
| `focus:` / `focus-visible:` | family별 1 row |
| `active:` / `disabled:` | family별 1 row |
| `aria-*:` / `aria-expanded:` | 한 row |
| `dark:` | 한 row |
| `sm:` / `md:` / `lg:` / `xl:` | family별 1 row |
| 포커스 상수 | `focusVisibleOutlinePrimary` 등 — focus-visible row 근처 |

**같은 family row 안**에서는 1→7 순서 권장 (예: `lg:w-full lg:p-2 lg:hover:bg-muted`).

**아님:** 1–7을 분류마다 **여러 row**로 쪼개기 · 서로 다른 family를 한 row에 섞기 (`hover:`와 `lg:`).

## 피하기

```tsx
className={[
  "flex",
  "items-center",
  "gap-2 p-2",
].join(" ")}

className={`flex ${isActive ? "bg-accent" : ""}`}
```

## 관련

- `easmo-interactive-focus`, `web/components/constants/focus-styles.ts`
- `web/components/ui/button-style.ts`, `Button.tsx`