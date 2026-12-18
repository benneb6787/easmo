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

| 항목 | 기준 크기 |
|---|---:|
| Header Height | 64px |
| Sidebar Width | 240px |
| Sidebar Collapsed | 72px |
| Main Content Padding | 24px |
| Card Padding | 24px |
| Form Max Width | 800px |

## 4. Border Radius

| Token | 크기 | 용도 |
|---|---:|---|
| radius-sm | 4px | 작은 입력 및 Badge |
| radius-md | 8px | 버튼 및 입력 |
| radius-lg | 12px | 카드 및 모달 |
| radius-full | 9999px | 원형 요소 및 Pill |

## 5. Border

| 구분 | 기준 |
|---|---|
| 기본 테두리 | 1px solid |
| 구분선 | neutral-200 |
| 입력 테두리 | neutral-300 |
| Focus 테두리 | primary-500 |
| Error 테두리 | danger |

## 6. 적용 정책

- 4px 단위 간격 사용
- 화면 전체의 여백 규칙 통일
- 카드 내부 패딩 통일
- 목록 및 상세 화면의 콘텐츠 정렬 일관성 유지
- 지나치게 많은 중첩 카드 사용 지양
