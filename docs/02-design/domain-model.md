# 도메인 모델

- 문서 ID: `DOC-DOMAIN`
- 버전: 0.3
- 기준: [PROJECT_SPEC.md](../../PROJECT_SPEC.md) §13, §5–§12
- 관련: [erd.md](./erd.md), [database-schema.md](./database-schema.md)

## 1. 바운디드 컨텍스트 (MVP)

| 컨텍스트 | 애그리거트 루트 | 책임 |
|----------|-----------------|------|
| Tenant & Identity | `Company`, `User` | 테넌트, 계정, 역할, 권한, 회사 정책 |
| CRM | `Customer` | 고객, 속성, 수신 동의, 가져오기 |
| Segmentation | `Segment` | 조건 묶음 정의, 평가 캐시 |
| Segmentation | `CustomerGroup` | 세그먼트 조건을 특정 시점에 평가한 **대상 고객 목록**(캠페인·실행용) |
| Campaign | `Campaign` | 캠페인, 대상 스냅샷, 이벤트, 승인 |
| Operations | `AuditLog`, `ImpersonationSession` | 감사, 대리 접속 |

## 2. 엔티티 목록

### 2.1 회사 및 계정

`Company`, `User`, `CompanyUser`, `UserPermission`, `CompanyPolicy`, `CompanyCustomerField`, `CompanyListColumn`, `ServicePolicy`

### 2.2 고객·세그먼트·고객군

`Customer`, `CustomerAttribute`, `CustomerConsent`, `Segment`, `CustomerGroup`, `CustomerGroupMember`, `CustomerImportJob`, `CustomerImportColumn`, `CustomerImportStagingRow`, `CustomerImportRow`

### 2.3 캠페인 및 승인

`Campaign`, `CampaignAudience`, `CampaignEvent`, `CampaignApproval`, `CampaignApprovalHistory`

### 2.4 운영

`AuditLog`, `ImpersonationSession`

## 3. 핵심 관계 (불변 규칙)

- 모든 회사 소속 데이터는 `companyId`로 `Company`에 귀속.
- `Customer` 1 — N `CustomerConsent`, N `CustomerAttribute`.
- `Segment` 1 — N `CustomerGroup` (시점별 조건 평가·목록 고정 결과).
- `CustomerGroup` 1 — N `CustomerGroupMember` — N `Customer`.
- `Campaign` N — 1 `CustomerGroup` (캠페인이 참조하는 확정 대상 목록); 1 — N `CampaignAudience`, `CampaignEvent`; 0..1 `CampaignApproval`; 1 — N `CampaignApprovalHistory`.
- 세그먼트 **정의**는 `conditionDefinition`만 변경하며, 기존 `CustomerGroup`·`CampaignAudience`는 자동 갱신하지 않는다.

ERD 다이어그램: [erd.md](./erd.md).

## 4. 값 객체·enum

[terminology.md](../00-overview/terminology.md) 및 [campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md) 참고.

## 5. Segment 조건 표현

- `conditionDefinition`: AND/OR 및 속성 predicate (JSON). 세그먼트의 본체.
- `lastEvaluatedMemberCount`, `lastEvaluatedAt`: 미리보기·재평가 시 갱신하는 **목록용 캐시** (조건 추출일 포함 표시).
- `conditionSummary`: (선택) 목록·상세용 1줄 요약 캐시.

## 6. CustomerGroup (추출 고객군)

- 세그먼트 `conditionDefinition`을 **특정 시점**에 평가하여 나온 고객 ID 집합을 `CustomerGroupMember`로 고정한다.
- `materializedAt`: 조건 추출일(추출 고객군 생성 시점).
- 캠페인 등록·수정 시 대상 세그먼트를 선택하고, 저장 시점에 **새 `CustomerGroup`을 생성**하여 `Campaign.customerGroupId`에 연결한다 (MVP).
- 이후 CRM 데이터가 바뀌어도 해당 `CustomerGroup`은 자동 재구성하지 않는다 (정적 대상 목록).

## 7. 고객 필드 메타·표시값

- `CompanyCustomerField`: 회사별 `fieldKey`, 화면 `label`, `storageKind`, `dataType`, `options`(code↔label).
- `CompanyListColumn`: 목록 그리드에 노출할 `fieldKey`와 순서만 보관.
- `CompanyPolicy.maxListColumns`: 선택 컬럼 상한(기본 10, 식별자 고정 열 제외). 시스템 관리자만 변경.
- 저장은 항상 **raw(canonical)**; 목록·상세의 **display**는 API가 필드 정의로 계산 (DB 컬럼 없음).
- `CustomerAttribute.key`는 `fieldKey`와 동일; 세그먼트·가져오기·중복 검사는 raw 기준.

## 8. 향후 확장 (도메인 예약)

행동 이벤트, SDK, Event Collector, 동적 세그먼트(실시간 재평가), 마케팅 자동화 — MVP 미포함. `CampaignEvent`와 행동 이벤트 저장소 분리 (SPEC §10.2).