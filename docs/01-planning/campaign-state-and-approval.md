# 캠페인 상태 및 승인 프로세스

- 문서 ID: `DOC-08-CAM`
- 버전: 0.1
- 기준: PROJECT_SPEC §7–§9, §8
- 관련: [../02-design/api-spec.md](../02-design/api-spec.md), [requirements.md](./requirements.md)

## 1. 설계 원칙

1. **캠페인 실행 라이프사이클** (`Campaign.status`)과 **승인 워크플로** (`CampaignApproval.status`)는 서로 다른 상태 체계다.
2. 두 enum을 **하나로 합치지 않는다**.
3. 승인 기능을 쓰지 않는 회사도 동일 캠페인 모델을 사용한다 (`Approval.status`는 `NONE` 중심).
4. **실행 가능 여부**는 회사 승인 정책, 현재 승인 상태, 캠페인 상태, 실행 일정을 **함께** 검증한다.

## 2. 캠페인 실행 상태 (`Campaign.status`)

| 상태 | 의미 |
|------|------|
| `DRAFT` | 작성 중 |
| `SCHEDULED` | 실행 일정이 설정된 상태 |
| `RUNNING` | 실행 중 |
| `COMPLETED` | 실행 프로세스 완료 |
| `PAUSED` | 실행 일시 중지 |
| `CANCELLED` | 캠페인 취소 |

- `COMPLETED`는 발송 프로세스 종료이며, 성공·실패·클릭은 `CampaignEvent`로 본다.
- 완료 후에도 발송 실패 대상이 있을 수 있다.

## 3. 승인 요청 상태 (`CampaignApproval.status`)

현재 캠페인에 대해 **유효한 실행 승인 요청**의 상태. (이력은 `CampaignApprovalHistory`.)

| 상태 | 의미 |
|------|------|
| `NONE` | 승인 요청 없음, 또는 회사가 승인 절차 미사용 |
| `PENDING` | 승인 대기 |
| `APPROVED` | 승인 완료 (해당 요청 기준) |
| `REJECTED` | 반려 |
| `CANCELLED` | 요청자가 승인 요청 취소 |

## 4. 회사 승인 정책

| 설정 | 관리 주체 | 동작 |
|------|-----------|------|
| `approvalRequired` | 회사 관리자 | `false`면 실행 요청 시 승인 단계 생략 |
| 사용자 `CAN_APPROVE_CAMPAIGN` | 회사 관리자 | 승인 메뉴·승인 API 허용 |

MVP는 **단일 승인 단계**만 존재한다.

## 5. 승인 프로세스 (확정 흐름)

```mermaid
sequenceDiagram
  participant Author as 일반사용자
  participant Sys as 서버
  participant Approver as 승인권한자

  Author->>Sys: 실행 요청
  Sys->>Sys: 회사 approvalRequired 확인
  alt 승인 비활성
    Sys->>Sys: 실행 절차 진행
  else 승인 활성
    Sys->>Sys: Approval PENDING 생성
    Approver->>Sys: 승인 또는 반려
    alt 승인
      Sys->>Sys: Approval APPROVED 기록
      Sys->>Sys: 실행 가능 상태로 전환
    else 반려
      Sys->>Sys: Approval REJECTED 사유 기록
      Author->>Sys: 수정 후 재요청
    end
  end
```

### 5.1 승인 액션 (확정)

| 액션 | 주체 | 결과 |
|------|------|------|
| 승인 요청 | 캠페인 작성/운영 사용자 | `PENDING` (승인 on일 때) |
| 승인 | 승인 권한 보유 사용자 | `APPROVED`, 승인자·일시·당시 캠페인 내용 기록 |
| 반려 | 승인 권한 보유 사용자 | `REJECTED`, 사유·일시 기록 |
| 요청 취소 | 요청자 | `CANCELLED` |
| 승인 완료 후 승인 취소 | — | **허용하지 않음** |

- 승인 권한자는 **본인이 만든 캠페인**도 승인할 수 있으나, **자동 승인 없음** (명시적 액션).

### 5.2 승인 대기 중 제약 (확정)

- `PENDING` 중 **중복 승인 요청 불가**.
- `PENDING` 중 **추가 실행 요청 불가**.
- 반려 또는 요청 취소 후 수정하여 **재요청 가능**.

### 5.3 캠페인 내용 변경과 승인 (확정)

| 상황 | 규칙 |
|------|------|
| `PENDING` 중 승인 대상 필드 변경 | 기존 승인 요청 **무효화**, 수정 후 **재요청** |
| `APPROVED` 이후 캠페인 수정 | **불가** |
| 변경 필요 | 기존 캠페인 **복제**하여 신규 캠페인 생성 (권장) |

무효화 대상 필드 (SPEC §8.4): **캠페인명, 채널, 대상 세그먼트, 실행 일정, 콘텐츠**.

### 5.4 승인 이력 기록 항목

캠페인 ID, 요청자·요청 일시, 승인/반려자, 결과, 일시, 반려 사유, 승인 당시 캠페인 스냅샷(또는 버전), 요청 취소 정보.

## 6. 실행 가능 여부 (가드)

아래를 **모두** 만족할 때만 실행(또는 예약 실행 트리거)을 허용한다.

```text
G1. 캠페인이 실행 요청 가능한 status (통상 DRAFT 또는 SCHEDULED — 구현 시 서비스 레이어에서 허용 목록 정의)
G2. Company.approvalRequired == false
    OR 현재 유효 Approval.status == APPROVED
G3. Approval.status != PENDING (대기 중에는 실행 불가)
G4. 대상 CustomerGroup 존재 및 회사 일치
G5. 필수 필드(채널, 일정, 콘텐츠 등) 검증 통과
```

승인 비활성 회사: 실행 요청 시 `Approval`은 `NONE` 유지 또는 별도 이력 없이 G1·G4·G5만 검증.

## 7. 캠페인 상태와 승인 상태 조합 (참고)

승인 on 회사의 대표 시나리오:

| Campaign.status (요약) | Approval.status | 사용자 관점 |
|------------------------|-----------------|-------------|
| `DRAFT` | `NONE` | 작성 중 |
| `DRAFT` | `PENDING` | 승인 대기 |
| `DRAFT`/`SCHEDULED` | `APPROVED` | 실행·예약 가능 |
| `DRAFT` | `REJECTED` | 수정 후 재요청 |
| `RUNNING` | `APPROVED` 또는 `NONE` | 실행 중 |
| `COMPLETED` | (이력) | 결과 조회만 |

`PAUSED`·`CANCELLED`와 승인 조합, 예약 변경, 중지·재개의 상세 전이는 PROJECT_SPEC에서 별도 확정 시 본 문서를 갱신한다.

## 8. Mock 실행과 상태 전이 (MVP)

승인·가드 통과 후 실행 시:

1. 필요 시 `CampaignAudience` 스냅샷 생성.
2. `RUNNING`으로 전환.
3. Mock 워커/서비스가 채널·대상별 `CampaignEvent` 생성 (`TARGETED` → `SENT` → …).
4. 처리 종료 시 `COMPLETED`.

중지(`PAUSED`)·취소(`CANCELLED`)는 MVP API·화면에 포함하되, 세부 전이 규칙은 서비스 구현 시 SPEC 보강 후 문서 동기화.

## 9. UI 연동

- 승인 권한자에게만 「캠페인 승인」 메뉴.
- 배지 = 로그인 사용자가 처리 가능한 `PENDING` 건수; 0이어도 메뉴 표시.
- 승인·반려 처리 시 배지에서 해당 건 제외.

## 10. API 매핑

[api-spec.md](../02-design/api-spec.md): `API-CAM-EXEC`, `API-APR-*`.

## 11. UI·Wireframe 확정 (SPEC §7–§8·§10 연동)

아래는 [wireframe-open-questions.md](../03-ui/reference/wireframe-open-questions.md) Campaign·Approve 항목 중 **SPEC·본 문서와 정합된** UX 결정이다. 화면 상세는 CAM·APR md.

| 항목 | 확정 내용 |
|------|-----------|
| MVP 채널 | `EMAIL`, `SMS`, `KAKAO` (Mock 발송; SPEC §5.5·§7) |
| 생성 vs 실행 | CAM-02는 **DRAFT 저장만**. 실행·승인은 **CAM-03**에서 수행 |
| 실행 요청 | primary 액션 **「실행 요청」** 하나. 승인 on 회사: 요청 시 `PENDING` (SPEC §8.2 1–4). 승인 off: 가드 통과 후 즉시 Mock 실행 또는 `SCHEDULED` 예약 |
| 승인 요청 시점 | 생성 직후 **별도** 승인 요청 버튼 없음; **실행 요청**에 승인 대기가 포함됨 |
| 예약 캠페인 수정 | `APPROVED` **이전**에는 CAM-04로 수정 가능. `PENDING` 중 승인 대상 필드 변경 시 요청 무효화·재요청 (§5.3). `APPROVED` 이후 수정 **불가** (복제 권장) |
| 중지·재개 | `RUNNING` → `pause` → `PAUSED` → `resume` 또는 `cancel` (`API-CAM` pause/resume/cancel) |
| 요청 취소 | `PENDING` 중 요청자는 CAM-03에서 **승인 요청 취소** (`POST .../approval/cancel`, SPEC §8.3) |
| 반려 | APR-02에서 **반려 사유 필수** |
| 본인 캠페인 승인 | 허용, 명시적 승인 액션·이력 (SPEC §3.6, §8.1) |
| Mock·집계 | §8: `TARGETED` → `SENT` → `DELIVERED`/`FAILED` → `CLICKED`. CAM-05는 SPEC §10.3 지표 표시 |
| 클릭 지표 (화면) | **주 지표**: `CLICKED` 이벤트 수. **보조**: 클릭한 고객 수(중복 제거, Mock 시 고객 단위 집계) |

아직 SPEC §15·대시보드 쿼리 등에 남는 항목(기본 조회 기간, 성공률 분모 세부)은 wireframe reference에 유지한다.