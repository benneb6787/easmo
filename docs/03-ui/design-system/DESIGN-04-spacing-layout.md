# DS-04. Spacing & Layout

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-04 |
| 문서명 | Spacing & Layout |
| 목적 | 화면 배치, 여백 및 크기 규칙 정의 |

## 2. Spacing Scale

기본 간격 단위는 4px로 정의한다.

| Token | 크기 | 용도 |
|---|---:|---|
| space-1 | 4px | 최소 간격 |
| space-2 | 8px | 아이콘 및 텍스트 간격 |
| space-3 | 12px | 입력 요소 내부 |
| space-4 | 16px | 컴포넌트 간격 |
| space-5 | 20px | 그룹 간격 |
| space-6 | 24px | 카드 및 콘텐츠 간격 |
| space-8 | 32px | 섹션 간격 |
| space-10 | 40px | 큰 영역 간격 |
| space-12 | 48px | 페이지 영역 구분 |

## 3. Layout Size

[COMMON-01](../common/COMMON-01-layout.md) 레이아웃(사이드바 + 콘텐츠 열) 기준. Tailwind 구현 예: `h-14`, `w-14`, `lg:w-64`.

| 항목 | 기준 크기 | 비고 |
|---|---:|---|
| Mobile Header Height | 48px | `h-12`, `< md` |
| Content / Sidebar Row Height | 56px | 로고 행·프로필 행·보조 헤더 `h-14` |
| Sidebar Width (Desktop) | 256px | `lg:w-64`, 라벨 포함 |
| Sidebar Width (Tablet) | 56px | `w-14`, 아이콘 레일 |
| Main Content Padding | 24px | 화면별 `p-6` 등 |
| Card Padding | 24px | |
| Form Max Width | 800px | |

## 4. Border Radius

| Token | 크기 | 용도 |
|---|---:|---|
| radius-sm | 4px | 작은 입력 및 Badge |
| radius-md | 8px | 버튼 및 입력 |
| radius-lg | 12px | 카드 및 모달 |
| radius-full | 9999px | 원형 요소 및 Pill |

## 5. Border

| 구분 | 기준 | `globals.css` / Tailwind |
|---|---|---|
| 기본 테두리 | 1px solid | `border border-border` (`--olive-5`) |
| 구분선 | 옅은 neutral | `border-border` 또는 `bg-border` (`hr`) |
| 입력 테두리 | 기본 | `border-input` |
| 입력 Hover | — | `border-input-hover` (`--green-8`) |
| 입력 Focus | — | `border-input-focus` |
| 오류 | danger | `border-input-invalid` / `border-destructive` |
| 사이드바 | — | `sidebar-border` |

Focus 링(box-shadow `ring-*`)은 사용하지 않는다 ([DS-07](./DESIGN-07-component-styles.md) §10).

## 6. 적용 정책

- 4px 단위 간격 사용
- 화면 전체의 여백 규칙 통일
- 카드 내부 패딩 통일
- 목록 및 상세 화면의 콘텐츠 정렬 일관성 유지
- 지나치게 많은 중첩 카드 사용 지양
