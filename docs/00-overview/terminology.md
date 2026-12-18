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

## 세그먼트·추출 고객군

| 용어 | 코드 엔티티 | 설명 |
|------|-------------|------|
| 세그먼트 | `Segment` | 고객 속성 조건 묶음 (`conditionDefinition`). 목록의 고객 수·조건 추출일은 평가 캐시 |
| 추출 고객군 | `CustomerGroup` | 세그먼트를 특정 시점에 평가해 고정한 대상 고객 목록. 캠페인이 참조 |
| 조건 추출일 | `Segment.lastEvaluatedAt` / `CustomerGroup.materializedAt` | 세그먼트 목록 캐시 vs 캠페인용 목록 고정 시점 |

UI·기획 문구는 **세그먼트**로 통일한다. `CustomerGroup`은 스키마·API 내부 명칭으로 유지한다.

## 고객 필드·목록 표시

| 용어 | 설명 |
|------|------|
| `fieldKey` | 필드 식별자 (목록 컬럼·API·`CustomerAttribute.key`) |
| raw | DB에 저장하는 값 (세그먼트·가져오기·수정) |
| display | 화면 표시문구; API가 `CompanyCustomerField`로 계산 |
| `CompanyCustomerField` | 회사별 필드 정의 (label, type, options) |
| `CompanyListColumn` | 목록에 어떤 `fieldKey`를 몇 번째에 둘지 |

## 기타 enum

- `ConsentChannel`: `EMAIL`, `SMS`, `KAKAO`
- `CampaignEventType`: `TARGETED`, `SENT`, `DELIVERED`, `FAILED`, `CLICKED`
- `CustomerStatus`: `ACTIVE`, `DELETED`

## 화면·요구사항 ID

- `FR-*` — 기능 요구사항 ([requirements.md](../01-planning/requirements.md))
- `UI-ID` — 화면 식별자: `AUTH-01`, `CRM-01`, `ADM-01`~`ADM-08`, `CAM-01`, `APR-01`, `DSH-01`, `SEG-01`, `COMMON-01` 등 ([03-ui/README.md](../03-ui/README.md))
- `DS-*` — 디자인 시스템 문서 ([design-system/README.md](../03-ui/design-system/README.md))
- Wireframe 미확정 검토 — [wireframe-open-questions.md](../03-ui/reference/wireframe-open-questions.md) (확정 정책은 SPEC 우선)