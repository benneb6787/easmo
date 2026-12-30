# DS-06. Button & Interaction

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-06 |
| 문서명 | Button & Interaction |
| 목적 | 버튼 유형 및 사용자 인터랙션 규칙 정의 |
| 구현 | `web/components/ui/Button.tsx`, `web/components/ui/button-style.ts`, `web/app/globals.css` |

## 2. Button Types

버튼은 **style** (겉모양)과 **intent** (의미) 두 축으로 고른다. 구현 prop은 **`variant`** (`solid` | `soft` | `outline`) · **`intent`**. (React/HTML 인라인 CSS용 `style` 속성과는 별개.)

### 2.1 style (`variant`)

| `variant` | 의미 | 시각 |
|---|---|---|
| `solid` | 채움 | 단색 배경 + 대비 전경 |
| `soft` | 소프트 | 연한 시맨틱 배경 (Toast surface와 동일 토큰) |
| `outline` | 아웃라인 | 페이지 배경 + 시맨틱 테두리·글자 |

기본값: **`solid`**.

### 2.2 intent

| intent | 의미 | 예시 |
|---|---|---|
| `primary` | 브랜드 주 액션 | 저장, 등록 |
| `secondary` | 중립 보조 | 미리보기, 내보내기 |
| `success` | 긍정·완료 | 승인, 완료 |
| `info` | 정보 안내 | 자세히 |
| `warning` | 주의 | 보류, 검토 |
| `destructive` | 파괴·위험 | 삭제, 반려 |
| `ghost` | 최소 강조 | 더 보기, 아이콘 닫기 |

기본값: **`primary`**. `ghost`도 **solid / soft / outline** 세 style 조합을 각각 둔다 (§2.3).

### 2.3 intent × style 토큰 매트릭스 (라이트)

| intent | solid | soft | outline |
|---|---|---|---|
| **primary** | `bg-primary`, `primary-hover` | `bg-accent`, `accent-hover` | `border-primary`, `text-primary`, hover `accent` |
| **secondary** | `bg-secondary`, `secondary-hover` | `bg-muted`, `secondary-hover` | `border-border`, hover `muted` |
| **success** | `success-solid`, `success-solid-hover` | `bg-success`, `success-hover` | `border-success-foreground`, hover `success` |
| **info** | `info-solid`, `info-solid-hover` | `bg-info`, `info-hover` | `border-info-foreground`, hover `info` |
| **warning** | `warning-solid`, `warning-solid-hover` | `bg-warning`, `warning-hover` | `border-warning-foreground`, hover `warning` |
| **destructive** | `destructive` | `bg-error`, `error-hover` | `border-destructive`, `text-destructive`, hover `error` |
| **ghost** | 배경 투명, hover `muted` | `bg-muted`, hover `secondary-hover` | `border-border`, 배경 투명, hover `muted` |

다크: feedback **soft** 버튼은 Toast와 surface 분리를 위해 `*-soft` 토큰을 쓴다. **solid** feedback는 `*-solid`(Toast solid와 동일 HEX). 자세한 HEX는 §7.3.

### 2.4 화면에서 자주 쓰는 조합

| 역할 | `variant` | `intent` |
|---|---|---|
| 주요 CTA | `solid` | `primary` |
| 모달 취소 | `outline` | `secondary` |
| 삭제 확인 | `solid` | `destructive` |
| Toast 닫기 | `solid` | `ghost` |
| 테이블·툴바 약한 액션 | `soft` 또는 `solid` | `ghost` |

## 3. Button Size

| 크기 | 높이 | 용도 |
|---|---:|---|
| Small | 32px | 테이블 내부 |
| Medium | 40px | 기본 버튼 |
| Large | 48px | 주요 CTA |

## 4. Button States

- Default
- Hover
- Active
- Focus
- Disabled
- Loading

## 5. Interaction Rules

### 클릭
- 클릭 가능한 요소는 명확하게 표현
- 클릭 영역은 충분한 크기로 확보
- 중복 클릭으로 인한 중복 요청 방지

### Hover
- 클릭 가능한 요소에 Hover 스타일 적용
- 현재 선택된 메뉴와 Hover 상태 구분

### Focus
- 키보드 탐색 시 Focus 표시
- Focus 상태가 명확하게 보이도록 처리

### Loading
- 처리 중 버튼 상태 표시
- 처리 중 중복 실행 방지

## 6. 적용 정책

- 한 화면의 주요 CTA는 `variant="solid"` `intent="primary"` 하나를 중심으로 구성
- 위험한 액션은 `intent="destructive"` (solid 또는 outline)
- 취소·닫기는 **`variant="outline"` `intent="secondary"`** (Form/Confirm Cancel 기본)
- Disabled 상태는 시각적으로 구분
- 버튼 크기 및 간격 통일

## 7. Web 구현 매핑

`Button`은 `variant` · `intent` · `size` prop을 사용한다. DOM: `data-variant`, `data-intent`, `data-size`.

### 7.1 `variant` · `intent`

§2.1~§2.3을 따른다. 클래스 조합은 [button-style.ts](../../../web/components/ui/button-style.ts)의 `buttonLooks[intent][variant]` · `buttonSizeClasses` 맵으로 연결한다 (`buttonClassName` 헬퍼).

### 7.2 `size` prop

| DS 크기 | `size` 값 | 높이 | 아이콘 전용 |
|---|---|---:|---|
| — (초소형) | `xs` | 24px | `icon-xs` (24px) |
| Small | `sm` | 32px | `icon-sm` (32px) |
| Medium | `default` (기본값) | 40px | `icon` (40px) |
| Large | `lg` | 48px | `icon-lg` (48px) |

`xs`·아이콘 크기는 밀집 UI·아이콘 버튼용 확장이다.

### 7.3 CSS 변수 (`globals.css`)

**블록 3** — primary / secondary / destructive + `*-focus`, `accent-hover`.

**블록 5** — Toast surface (`success`, `info`, …) + 버튼용 확장:

| 접미사 | 용도 |
|---|---|
| (없음) | Toast·버튼 **soft** surface (라이트) |
| `-hover` | soft 버튼 hover (라이트) |
| `-focus` | 해당 intent Focus 테두리 |
| `-solid` / `-solid-foreground` / `-solid-hover` | feedback **solid** 버튼 (라이트·다크) |
| `-soft` / `-soft-foreground` | 다크에서만 — Toast와 분리된 soft 버튼 surface |

**destructive:** API `intent="destructive"` ↔ CSS `--destructive` (solid), soft는 `--error` surface. 폼 `aria-invalid`와 solid 색 공유.

### 7.4 사용 예

```tsx
import { Button } from "@/components/ui/Button"

<Button>저장</Button>
<Button variant="outline" intent="secondary">취소</Button>
<Button variant="soft" intent="primary">미리보기</Button>
<Button variant="solid" intent="ghost" size="sm">더 보기</Button>
<Button variant="solid" intent="destructive" size="sm">삭제</Button>
```

### 7.5 이전 단일 `variant` (구 API) 매핑

| 이전 한 축 `variant` | 현재 |
|---|---|
| `primary` (기본) | `variant="solid" intent="primary"` |
| `secondary` | `variant="solid" intent="secondary"` |
| `outline` (취소) | `variant="outline" intent="secondary"` |
| `ghost` | `variant="solid" intent="ghost"` |
| `danger` | `variant="solid" intent="destructive"` |

| shadcn | 현재 |
|---|---|
| `default` | `solid` + `primary` |
| `destructive` | `solid` + `destructive` |

### 7.6 Focus 스타일 구현

- `Button` base: `focus-styles.ts`의 `focusVisibleOutlineBase` ([DS-07](./DESIGN-07-component-styles.md) §11).
- intent별 색: `buttonLooks`의 `focus-visible:outline-*-focus/50`. **ghost**는 `primary-focus`.
- 클릭(`:focus`만) 시 outline transparent — 링 미표시.

## 8. 관련 문서

- 색상: [DS-02 Color System](./DESIGN-02-color-system.md)
- 컴포넌트 공통: [DS-07 Component Styles](./DESIGN-07-component-styles.md)