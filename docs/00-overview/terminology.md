# 용어 및 상태값

- 기준: PROJECT_SPEC, [docs/README.md](../README.md)

## 역할

| 기획 | 코드 `Role` |
|------|-------------|
| 시스템 관리자 | `SYSTEM_ADMIN` |
| 회사 관리자 | `COMPANY_ADMIN` |
| 일반 사용자 | `MEMBER` |

승인 권한: `UserPermission.canApproveCampaign` (역할 아님).

## Campaign.status

`DRAFT`, `SCHEDULED`, `RUNNING`, `COMPLETED`, `PAUSED`, `CANCELLED`

## CampaignApproval.status

`NONE`, `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`

## 기타 enum

- `ConsentChannel`: `EMAIL`, `SMS`, `KAKAO`
- `CampaignEventType`: `TARGETED`, `SENT`, `DELIVERED`, `FAILED`, `CLICKED`
- `CustomerStatus`: `ACTIVE`, `DELETED`

## 화면·요구사항 ID

- `FR-*` — 기능 요구사항 ([requirements.md](../01-planning/requirements.md))
- `UI-ID` — 화면 식별자: `AUTH-01`, `CRM-01`, `ADM-01`~`ADM-08`, `CAM-01`, `APR-01`, `DSH-01`, `SEG-01`, `COMMON-01` 등 ([03-ui/README.md](../03-ui/README.md))
- `DS-*` — 디자인 시스템 문서 ([design-system/README.md](../03-ui/design-system/README.md))
- Wireframe 미확정 검토 — [wireframe-open-questions.md](../03-ui/reference/wireframe-open-questions.md) (확정 정책은 SPEC 우선)