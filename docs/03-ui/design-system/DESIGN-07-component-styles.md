# DS-07. Component Styles

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-07 |
| 문서명 | Component Styles |
| 목적 | 공통 UI 컴포넌트의 디자인 규칙 정의 |

## 2. Input

- 높이: 40px
- Border: 1px solid neutral-300
- Radius: 8px
- Focus: Primary Color
- Error: Danger Color
- Disabled: 회색 배경

## 3. Select

- 기본 Input과 동일한 크기
- Dropdown Indicator 표시
- 선택된 값 표시
- 검색형 Select 지원 여부는 컴포넌트별 결정

## 4. Checkbox & Radio

- 선택 상태 명확하게 표시
- 선택 불가 상태 제공
- Label 클릭으로도 선택 가능
- 여러 선택이 필요한 경우 Checkbox 사용
- 단일 선택인 경우 Radio 사용

## 5. Badge

| 유형 | 용도 |
|---|---|
| Success | 완료, 활성 |
| Warning | 대기, 주의 |
| Danger | 실패, 오류 |
| Info | 정보 |
| Neutral | 일반 상태 |

## 6. Card

- 흰색 배경
- 1px Border 또는 약한 Shadow
- 12px Radius
- 24px Padding

## 7. Table

- Header와 Body 시각적으로 구분
- Row Height는 48~56px 기준
- Hover 상태 제공
- 정렬 가능한 컬럼 표시
- Empty State 제공
- 페이지네이션 규칙 통일

## 8. Modal

- 배경 Overlay 적용
- 제목 및 본문 구분
- 하단 액션 영역 고정
- ESC 및 외부 클릭 동작은 모달 유형별 정책 적용

## 9. Tooltip

- 아이콘 버튼 및 축약된 정보에 사용
- 짧고 명확한 설명 제공
- 중요한 정보는 Tooltip에만 의존하지 않음

## 10. 적용 정책

- Common 컴포넌트([COMMON-01](../common/COMMON-01-layout.md) ~ [COMMON-08](../common/COMMON-08-feedback.md))는 이 문서의 디자인 기준을 따름
- 컴포넌트별 임의 색상 및 크기 사용 지양
- 신규 UI 추가 시 기존 컴포넌트 스타일 재사용 우선
