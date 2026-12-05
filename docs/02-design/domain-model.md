# 도메인 모델

- 문서 ID: `DOC-DOMAIN`
- 버전: 0.1
- 기준: [PROJECT_SPEC.md](../../PROJECT_SPEC.md) §13, §5–§12
- 관련: [erd.md](./erd.md), [database-schema.md](./database-schema.md)

## 1. 바운디드 컨텍스트 (MVP)

| 컨텍스트 | 애그리거트 루트 | 책임 |
|----------|-----------------|------|
| Tenant & Identity | `Company`, `User` | 테넌트, 계정, 역할, 권한, 회사 정책 |
| CRM | `Customer` | 고객, 속성, 수신 동의, 가져오기 |
| Segmentation | `CustomerGroup` | 정적 고객군·멤버 |
| Campaign | `Campaign` | 캠페인, 대상 스냅샷, 이벤트, 승인 |
| Operations | `AuditLog`, `ImpersonationSession` | 감사, 대리 접속 |

## 2. 엔티티 목록

### 2.1 회사 및 계정

`Company`, `User`, `CompanyUser`, `UserPermission`, `CompanyPolicy`, `CompanyListColumn`, `ServicePolicy`

### 2.2 고객 및 고객군

`Customer`, `CustomerAttribute`, `CustomerConsent`, `CustomerGroup`, `CustomerGroupMember`, `CustomerImportJob`, `CustomerImportRow`

### 2.3 캠페인 및 승인

`Campaign`, `CampaignAudience`, `CampaignEvent`, `CampaignApproval`, `CampaignApprovalHistory`

### 2.4 운영

`AuditLog`, `ImpersonationSession`

## 3. 핵심 관계 (불변 규칙)

- 모든 회사 소속 데이터는 `companyId`로 `Company`에 귀속.
- `Customer` 1 — N `CustomerConsent`, N `CustomerAttribute`.
- `CustomerGroup` 1 — N `CustomerGroupMember` — N `Customer`.
- `Campaign` N — 1 `CustomerGroup`; 1 — N `CampaignAudience`, `CampaignEvent`; 0..1 `CampaignApproval`; 1 — N `CampaignApprovalHistory`.

ERD 다이어그램: [erd.md](./erd.md).

## 4. 값 객체·enum

[terminology.md](../00-overview/terminology.md) 및 [campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md) 참고.

## 5. CustomerGroup 조건 표현

- `conditionDefinition`: AND/OR 및 속성 predicate (JSON).
- `CustomerGroupMember`: 저장 시점 멤버 고정, 이후 자동 재구성 없음 (정적 고객군).

## 6. 향후 확장 (도메인 예약)

행동 이벤트, SDK, Event Collector, 동적 세그먼트, 마케팅 자동화 — MVP 미포함. `CampaignEvent`와 행동 이벤트 저장소 분리 (SPEC §10.2).