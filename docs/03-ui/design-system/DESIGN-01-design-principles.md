# DS-01. Design Principles

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-01 |
| 문서명 | Design Principles |
| 목적 | 서비스 전체의 디자인 방향과 일관성 정의 |
| 적용 범위 | CRM / Segment / Campaign / Approval / Dashboard / Admin |

관련: [README](./README.md) (DS 목록). Wireframe 확정 전 검토: [wireframe-open-questions.md](../reference/wireframe-open-questions.md).

## 2. 디자인 방향

### 2.1 기본 컨셉
- B2B SaaS 서비스에 적합한 전문적인 디자인
- 정보 전달과 업무 효율을 우선하는 UI
- 복잡한 데이터를 쉽게 이해할 수 있는 구조
- 불필요한 장식보다 명확한 정보 계층 강조

### 2.2 핵심 원칙

| 원칙 | 설명 |
|---|---|
| Consistency | 모든 화면에서 일관된 UI 제공 |
| Clarity | 정보와 액션을 명확하게 구분 |
| Efficiency | 반복 작업을 최소화 |
| Accessibility | 다양한 사용자가 쉽게 이용 |
| Scalability | 기능 확장에 대응 가능한 구조 |

## 3. UI 기본 원칙

- 주요 액션은 화면에서 명확하게 구분
- 위험한 작업은 확인 절차 제공
- 목록과 상세 화면의 정보 밀도 구분
- 입력 오류는 해당 입력 필드에 표시
- 로딩, 빈 데이터, 오류 상태를 구분
- 상태를 색상만으로 전달하지 않음

## 4. 적용 정책

- 공통 디자인 토큰 사용
- 공통 컴포넌트 우선 사용
- 화면별 임의 스타일 최소화
- 신규 컴포넌트 제작 시 기존 디자인 규칙 준수
- 디자인 변경 시 관련 화면 전체 영향 확인
