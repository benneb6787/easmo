# DS-02. Color System

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-02 |
| 문서명 | Color System |
| 목적 | 서비스 전체에서 사용하는 색상 정의 |
| 컨셉 | **Sage Green** — 차분함, 신뢰감, 정돈된 정보, 자연스러운 포인트 |

## 2. 브랜드 적용 방향

| 디자인 요소 | 방향 | 토큰 |
|---|---|---|
| 전체 배경 | 따뜻한 화이트 / 밝은 그레이 | `neutral-50`, `neutral-100` |
| Primary | 세이지 그린 | `primary-500` ~ `primary-700` |
| 텍스트 | 짙은 차콜 | `neutral-700`, `neutral-900` |
| 카드 | 화이트 | `white`, `background-card` |
| 테두리 | 옅은 웜 그레이 | `neutral-200`, `neutral-300` |
| 버튼 | 딥 세이지 그린 | `primary-600`, Hover `primary-700` |
| 활성 메뉴 | 연한 세이지 배경 | `primary-50`, `primary-100` |
| 상태 표시 | 의미별 Semantic | `success`, `warning`, `danger`, `info` |

## 3. Primary Colors

| Token | HEX | 용도 |
|---|---|---|
| primary-50 | #F2F6F1 | 선택 영역 배경, 활성 사이드바 메뉴 |
| primary-100 | #E4EDE2 | Hover 배경 |
| primary-200 | #C9D9C7 | 약한 강조 테두리 |
| primary-500 | #64866B | 기본 포인트, 링크, Focus 링 |
| primary-600 | #4E7056 | 주요 버튼 (Primary Button) |
| primary-700 | #3D5945 | 버튼 Hover |
| primary-900 | #25372C | 강조 텍스트, 브랜드 강조 |

## 4. Neutral Colors

> 구현 시 Tailwind 등에서 기존 `gray-*` 명칭을 쓰는 경우, 본 문서의 `neutral-*`와 **동일 스케일**로 매핑한다.

| Token | HEX | 용도 |
|---|---|---|
| neutral-50 | #FAFAF8 | 페이지 배경 (`background-primary`) |
| neutral-100 | #F4F5F1 | 보조 배경, Hover (`background-secondary`) |
| neutral-200 | #E8EAE4 | 구분선 |
| neutral-300 | #D8DBD3 | 기본 테두리, 입력 Border |
| neutral-500 | #777D73 | 보조 텍스트, 비활성에 가까운 보조 |
| neutral-700 | #41473F | 본문 텍스트 |
| neutral-900 | #1E241F | 주요 제목 |
| white | #FFFFFF | 카드·입력 배경 |

## 5. Semantic Colors

상태·피드백 전용. Primary(세이지)와 **혼용하지 않는다**.

| Token | HEX | 용도 |
|---|---|---|
| success | #247344 | 완료, 성공, 활성 |
| warning | #A86412 | 대기, 주의 |
| danger | #B83B36 | 오류, 실패, 삭제 |
| info | #356B91 | 정보, 안내 |

## 6. Background · 역할 토큰

| Token | HEX | 매핑 |
|---|---|---|
| background-primary | #FAFAF8 | `neutral-50` |
| background-secondary | #F4F5F1 | `neutral-100` |
| background-card | #FFFFFF | `white` |
| background-hover | #F4F5F1 | `neutral-100` |
| background-selected | #F2F6F1 | `primary-50` |

## 7. 적용 정책

- Primary는 주요 액션·브랜드 포인트에만 사용한다.
- Neutral는 기본 UI(배경, 텍스트, 테두리)에 사용한다.
- Semantic는 상태·피드백(Badge, Alert, 검증 오류)에만 사용한다.
- Success도 녹색 계열이나 **브랜드 Primary보다 채도·명도가 다름** — 「성공」과 「주 액션」을 색만으로 혼동하지 않도록 아이콘·문구 병행.
- 오류·위험은 `danger`; Primary로 위험을 표현하지 않는다.
- 색상만으로 상태를 전달하지 않고 텍스트·아이콘을 함께 쓴다 ([DS-01](./DESIGN-01-design-principles.md)).
- 관련: 버튼 [DS-06](./DESIGN-06-button-interaction.md), 컴포넌트 [DS-07](./DESIGN-07-component-styles.md), 레이아웃 [DS-04](./DESIGN-04-spacing-layout.md).

## 8. Web 구현 토큰 (`globals.css`)

단일 소스: `web/app/globals.css`

### 8.1 스택

| import / 설정 | 역할 |
|---------------|------|
| `pretendard` CSS | 본문 폰트 ([DS-03](./DESIGN-03-typography.md)) |
| `@radix-ui/themes/styles.css` | Themes 컴포넌트 기본 |
| `tailwindcss` + `@theme inline` | `--color-*` → Tailwind 유틸 (`bg-primary` 등) |
| `tw-animate-css` | 전환·애니메이션 유틸 |

Radix `<Theme>` 권장: `accentColor="green"` `grayColor="olive"` `radius="medium"` — `(main)/layout.tsx`

### 8.2 스케일 매핑 (문서 §3–§5 ↔ CSS)

§3–§6의 **primary-50…900**, **neutral-50…900**은 기획용 이름이다. web에서는 아래 Radix 스케일에 매핑한다.

| 기획 토큰 (예) | CSS 스케일 | 비고 |
|----------------|------------|------|
| neutral-50, background-primary | `--olive-1` | `--background` |
| neutral-100 | `--olive-2` | `--secondary`, `--muted` (라이트) |
| neutral-200~300, border | `--olive-3`~`5` | `--border`, `--input` |
| neutral-700~900, 본문 | `--olive-11`~`12` | `--foreground` |
| primary-50~100, 선택 배경 | `--green-1`~`2` | `--accent`, sidebar accent |
| primary-600~700, CTA | `--green-9`~`10` | `--primary`, `--primary-hover` |
| success / warning / danger / info | `--grass-*`, `--amber-*`, `--tomato-*`, `--blue-*` | §5 Semantic; 피드백 블록 |

`grayColor="olive"` 시 Radix `--gray-1`…`12` = `--olive-1`…`12`.

### 8.3 shadcn 관례 블록 (`:root` / `.radix-themes`)

`@theme inline`으로 Tailwind에 노출된다.

| 블록 | 변수 (요약) | Tailwind 예 |
|------|-------------|-------------|
| 1 페이지 | `background`, `foreground`, `border`, `radius` (0.425rem) | `bg-background`, `rounded-lg` |
| 2 Input | `input`, `input-foreground`, `input-hover`, `input-focus`, `input-invalid` | `border-input`, `border-input-focus` |
| 3 시맨틱 | `primary` · `secondary` · `accent` · `destructive` + `foreground` / `hover` / `focus`, `muted` | `bg-primary`, `outline-primary-focus/50` |
| 4 영역 | `card`, `popover`, `sidebar-*`, `chart-1`…`5` | `bg-sidebar`, `text-sidebar-foreground` |
| 5 피드백 | `success`·`info`·`warning`·`error` + `-solid*` / `-hover` / `-focus` / 다크 `-soft*` | `bg-success-solid` ([DS-06](./DESIGN-06-button-interaction.md) §7.3) |

- **라이트/다크:** `.dark` / `.radix-themes.dark`에서 동일 변수명 재정의 (카드·피드백 surface 값만 변경).
- **Radix 포커스:** `.radix-themes { --focus-8: color-mix(..., var(--primary-focus) 50%, transparent); }` — Themes 컨트롤과 앱 outline 톤 정렬.
- **Toast(예정):** 블록 5 surface만. `chart-*`는 차트 전용.
- **`--destructive`** (버튼·폼) vs **`--error`** (Toast type=error) — tomato 계열, 용도별 이름.

### 8.4 Base layer

```css
* { border-border; outline-primary-focus/50; }
body { bg-background text-foreground; }
html { font-sans; } /* Pretendard */
```

컴포넌트는 [DS-07](./DESIGN-07-component-styles.md) §10에 따라 `ring-*` 대신 outline·border 포커스를 쓴다.