# DS-06. Button & Interaction

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-06 |
| 문서명 | Button & Interaction |
| 목적 | 버튼 유형 및 사용자 인터랙션 규칙 정의 |

## 2. Button Types

| 유형 | 용도 | 예시 |
|---|---|---|
| Primary | 주요 액션 (primary-600 / Hover primary-700) | 저장, 생성, 실행 |
| Secondary | 보조 액션 | 취소, 이전 |
| Outline | 일반 액션 | 상세 보기 |
| Ghost | 약한 액션 | 더 보기 |
| Danger | 위험 액션 | 삭제 |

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

- 한 화면의 Primary Button은 주요 액션 하나를 중심으로 구성
- 위험한 액션은 Danger 스타일 적용
- 취소 및 닫기는 Secondary 스타일 적용
- Disabled 상태는 시각적으로 구분
- 버튼 크기 및 간격 통일
