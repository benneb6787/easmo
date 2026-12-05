# 사용자별 업무 흐름 (User Flow)

- 문서 ID: `DOC-03-FLOW`
- 버전: 0.1
- 관련: [information-architecture.md](./information-architecture.md), [campaign-state-and-approval.md](./campaign-state-and-approval.md)

## 1. 페르소나

| ID | 페르소나 | 역할 |
|----|----------|------|
| P1 | 마케터 | `MEMBER` |
| P2 | 마케터(승인자) | `MEMBER` + `CAN_APPROVE_CAMPAIGN` |
| P3 | 데이터 관리자 | `COMPANY_ADMIN` |
| P4 | 복합 담당 | `COMPANY_ADMIN` + `MEMBER` |
| P5 | 플랫폼 운영 | `SYSTEM_ADMIN` |

## 2. 공통: 로그인·회사 컨텍스트

```mermaid
flowchart TD
  start[Login] --> auth{인증 성공}
  auth -->|No| start
  auth -->|Yes| ctx{소속 회사}
  ctx -->|단일| appHome[역할별 홈]
  ctx -->|복수| pick[회사 선택]
  pick --> appHome
  appHome --> shell[AppShell 사이드바]
```

- 서버는 세션·토큰으로 사용자·`companyId`·역할·권한을 확정한다.

## 3. P3/P4: 고객 데이터 가져오기

```mermaid
flowchart LR
  A[고객관리] --> B[데이터 가져오기]
  B --> C[파일 업로드]
  C --> D[컬럼 매핑]
  D --> E[수신동의 매핑]
  E --> F[미리보기]
  F --> G{실행}
  G --> H[가져오기 결과]
  H --> I[고객 목록]
```

- 중복 행: 회사 `CompanyPolicy.importDuplicateHandling` (`UPDATE` | `SKIP`).
- 빈 매핑 값은 기존 고객 필드를 비우지 않음.

## 4. P1/P4: 정적 고객군 생성

```mermaid
flowchart TD
  S1[고객군 관리] --> S2[새 고객군]
  S2 --> S3[조건 AND/OR 설정]
  S3 --> S4[추출 미리보기]
  S4 --> S5[이름 설명 입력]
  S5 --> S6[저장]
  S6 --> S7[멤버 고정]
```

## 5. P1/P4: 캠페인 작성·실행 (승인 OFF)

전제: `CompanyPolicy.approvalRequired = false`.

```mermaid
flowchart TD
  C1[캠페인 등록] --> C2[DRAFT 저장]
  C2 --> C3[실행 요청]
  C3 --> C4{가드 통과}
  C4 --> C5[Audience 스냅샷]
  C5 --> C6[RUNNING Mock 이벤트]
  C6 --> C7[COMPLETED]
  C7 --> C8[실행 결과 화면]
```

## 6. P1 + P2: 캠페인 실행 (승인 ON)

```mermaid
flowchart TD
  A1[실행 요청] --> A2[Approval PENDING]
  A2 --> A3{승인권한자}
  A3 -->|승인| A4[APPROVED]
  A3 -->|반려| A5[REJECTED 수정]
  A5 --> A2
  A4 --> A6[실행 Mock]
  A1 -->|요청 취소| A7[CANCELLED]
```

- 작성자가 승인권한을 같이 가져도 **별도 승인 클릭** 필요.

## 7. P2: 승인 메뉴 처리

```mermaid
flowchart LR
  M1[사이드바 캠페인 승인 배지] --> M2[대기 목록]
  M2 --> M3[상세 검토]
  M3 --> M4[승인 또는 반려]
  M4 --> M5[배지 갱신]
```

## 8. P1: 인사이트 대시보드

- 진입: `/app/dashboard/insight`
- 캠페인 상태·채널·기간 필터 → 집계 API → 카드·차트 (MVP는 SPEC §11.1 항목 범위).

## 9. P3: 회사 운영 Dashboard

- 진입: `/app/dashboard/operations`
- 계정 수·고객 수·캠페인 사용량 등 (구현된 집계 API 범위).

## 10. P3/P4: 계정·승인 권한·회사 정책

```mermaid
flowchart TD
  U1[계정 및 권한] --> U2[계정 목록]
  U2 --> U3[계정 등록/수정]
  U2 --> U4[회사 설정]
  U4 --> U5[승인 절차 on/off]
  U4 --> U6[승인 권한 토글]
  U4 --> U7[중복 식별 필드]
  U4 --> U8[목록 컬럼 설정]
```

## 11. P5: 시스템 관리·대리 접속

```mermaid
flowchart TD
  SA1[회사 상세] --> SA2[계정 목록]
  SA2 --> SA3[대리 접속 시작]
  SA3 --> SA4[Impersonation 배너]
  SA4 --> SA5[대상 사용자 화면 조회]
  SA5 --> SA6[접속 종료 복귀]
  SA3 --> SA7[AuditLog 기록]
```

## 12. 예외 흐름 (확정 정책)

| 상황 | 동작 |
|------|------|
| `PENDING` 중 캠페인 핵심 필드 수정 | 승인 요청 무효화 → 재요청 |
| `APPROVED` 후 수정 시도 | UI·API 거부; 복제 안내 |
| 승인 권한 없음 | 승인 메뉴 미노출, 승인 API 403 |
| 타 회사 `companyId` 조작 | 서버 403/404 |