# 03-ui

공통 UI, 화면별 Wireframe·명세, 디자인 시스템.

**Web 컴포넌트:** [reference/web-components.md](./reference/web-components.md) (`web/components/`) · 로드맵: [UI-COMPONENT-IMPROVEMENT-ROADMAP.md](./UI-COMPONENT-IMPROVEMENT-ROADMAP.md) · 토큰: [DESIGN-02 §8](./design-system/DESIGN-02-color-system.md)

화면 식별자는 **`UI-ID`** (`CRM-01`, `ADM-01`, `AUTH-01`, `COMMON-01` 등). 상세는 [information-architecture.md](../01-planning/information-architecture.md).

## 인증

| UI-ID | 화면명 | 경로 | 파일 |
|-------|--------|------|------|
| AUTH-01 | 로그인 | `/login` | [AUTH-01](./auth/AUTH-01-login.md) |

## Wireframe 확정 전 참고 (미확정)

- [reference/wireframe-open-questions.md](./reference/wireframe-open-questions.md)
- [page.md](../../page.md)

**확정 정책**: [PROJECT_SPEC.md](../../PROJECT_SPEC.md), [01-planning](../01-planning/README.md)

## 공통 UI

| UI-ID | 파일 |
|-------|------|
| COMMON-01 | [common/COMMON-01-layout.md](./common/COMMON-01-layout.md) |
| COMMON-02 | [common/COMMON-02-header.md](./common/COMMON-02-header.md) |
| COMMON-03 | [common/COMMON-03-sidebar.md](./common/COMMON-03-sidebar.md) |
| COMMON-04 | [common/COMMON-04-breadcrumb.md](./common/COMMON-04-breadcrumb.md) |
| COMMON-05 | [common/COMMON-05-modal.md](./common/COMMON-05-modal.md) |
| COMMON-06 | [common/COMMON-06-table.md](./common/COMMON-06-table.md) |
| COMMON-07 | [common/COMMON-07-form.md](./common/COMMON-07-form.md) |
| COMMON-08 | [common/COMMON-08-feedback.md](./common/COMMON-08-feedback.md) |

## 화면 인벤토리

| UI-ID | 화면명 | 경로 | 권한 | 파일 |
|-------|--------|------|------|------|
| CRM-01 | 고객 목록 | `/app/customers` | MEMBER, COMPANY_ADMIN | [CRM-01](./crm/CRM-01-customer-list.md) |
| CRM-02 | 고객 상세 | `/app/customers/[customerId]` | MEMBER, COMPANY_ADMIN | [CRM-02](./crm/CRM-02-customer-detail.md) |
| CRM-03 | 고객 등록 | `/app/customers/new` | COMPANY_ADMIN | [CRM-03](./crm/CRM-03-customer-create.md) |
| CRM-04 | 고객 수정 | `/app/customers/[customerId]/edit` *(IA; **Web은 CRM-02 상세 편집으로 대체**, 라우트 없음)* | COMPANY_ADMIN | [CRM-04](./crm/CRM-04-customer-edit.md) |
| CRM-05 | 데이터 가져오기·결과 | `/app/customers/import` *(IA 제안; **Web MVP:** `/customers/upload` 단일 4단계 위자드)* | COMPANY_ADMIN | [CRM-05](./crm/CRM-05-customer-import.md) |
| SEG-01 | 세그먼트 목록 | `/app/segments` | MEMBER | [SEG-01](./segment/SEG-01-segment-list.md) |
| SEG-02 | 세그먼트 생성 | `/app/segments/new` | MEMBER | [SEG-02](./segment/SEG-02-segment-create.md) |
| SEG-03 | 세그먼트 상세 | `/app/segments/[segmentId]` | MEMBER | [SEG-03](./segment/SEG-03-segment-detail.md) |
| SEG-04 | 세그먼트 수정 | `/app/segments/[segmentId]/edit` | MEMBER | [SEG-04](./segment/SEG-04-segment-edit.md) |
| CAM-01 | 캠페인 목록 | `/app/campaigns` | MEMBER | [CAM-01](./campaign/CAM-01-campaign-list.md) |
| CAM-02 | 캠페인 등록 | `/app/campaigns/new` | MEMBER | [CAM-02](./campaign/CAM-02-campaign-create.md) |
| CAM-03 | 캠페인 상세 | `/app/campaigns/[campaignId]` | MEMBER | [CAM-03](./campaign/CAM-03-campaign-detail.md) |
| CAM-04 | 캠페인 수정 | `/app/campaigns/[campaignId]/edit` | MEMBER | [CAM-04](./campaign/CAM-04-campaign-edit.md) |
| CAM-05 | 실행 결과 | `/app/campaigns/[campaignId]/results` | MEMBER | [CAM-05](./campaign/CAM-05-campaign-report.md) |
| APR-01 | 승인 대기 목록 | `/app/approvals` | canApprove | [APR-01](./approval/APR-01-approval-list.md) |
| APR-02 | 승인 상세 | `/app/approvals/[approvalId]` | canApprove | [APR-02](./approval/APR-02-approval-detail.md) |
| DSH-01 | 인사이트 | `/app/dashboard/insight` | MEMBER | [DSH-01](./dashboard/DSH-01-insight-dashboard.md) |
| DSH-02 | 회사 운영 | `/app/dashboard/operations` | COMPANY_ADMIN | [DSH-02](./dashboard/DSH-02-company-dashboard.md) |
| ADM-01 | 계정 목록 | `/app/settings/accounts` | COMPANY_ADMIN | [ADM-01](./admin/ADM-01-account-list.md) |
| ADM-02 | 계정 상세 | `/app/settings/accounts/[userId]` | COMPANY_ADMIN | [ADM-02](./admin/ADM-02-account-detail.md) |
| ADM-03 | 계정 등록 | `/app/settings/accounts/new` | COMPANY_ADMIN | [ADM-03](./admin/ADM-03-account-create.md) |
| ADM-08 | 계정 수정 | `/app/settings/accounts/[userId]/edit` | COMPANY_ADMIN | [ADM-08](./admin/ADM-08-account-edit.md) |
| ADM-04 | 회사 설정 | `/app/settings/company` | COMPANY_ADMIN | [ADM-04](./admin/ADM-04-company-settings.md) |
| ADM-05 | 회사 관리(시스템) | `/admin/companies` 등 | SYSTEM_ADMIN | [ADM-05](./admin/ADM-05-company-management.md) |
| ADM-06 | 전역 계정(시스템) | `/admin/accounts` | SYSTEM_ADMIN | [ADM-06](./admin/ADM-06-global-accounts.md) (초안) |
| ADM-07 | 서비스 정책(시스템) | `/admin/policies` | SYSTEM_ADMIN | [ADM-07](./admin/ADM-07-service-policies.md) (초안) |

API: [api-spec.md](../02-design/api-spec.md).

## Design System (DS-01 ~ DS-08)

[design-system/README.md](./design-system/README.md)