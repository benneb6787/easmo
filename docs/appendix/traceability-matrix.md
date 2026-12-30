# PROJECT_SPEC 추적 매트릭스

- 버전: 0.4 (FR↔UI↔API §2 추가)
- 기준: [PROJECT_SPEC.md](../../PROJECT_SPEC.md) v0.1

## 1. SPEC 절 → 문서

| PROJECT_SPEC | 주제 | 상세 문서 |
|--------------|------|-----------|
| §1 | 개요 | [project-overview.md](../00-overview/project-overview.md) |
| §2 | 범위 | [scope-and-roadmap.md](../00-overview/scope-and-roadmap.md), [requirements.md](../01-planning/requirements.md) §2 |
| §3–§4 | 권한·IA | [requirements.md](../01-planning/requirements.md) §3, [information-architecture.md](../01-planning/information-architecture.md) |
| §5–§6 | CRM·세그먼트 | [requirements.md](../01-planning/requirements.md), [03-ui/crm](../03-ui/crm/), [03-ui/segment](../03-ui/segment/), [wireframe-open-questions](../03-ui/reference/wireframe-open-questions.md) (미확정 참고) |
| §7–§9 | 캠페인·승인 | [campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md), [03-ui/campaign](../03-ui/campaign/), [03-ui/approval](../03-ui/approval/) |
| §10–§11 | 성과·대시보드 | [requirements.md](../01-planning/requirements.md), [03-ui/dashboard](../03-ui/dashboard/) |
| §12–§14 | 관리·보안 | [requirements.md](../01-planning/requirements.md), [03-ui/admin](../03-ui/admin/), [authentication-and-authorization.md](../04-development/authentication-and-authorization.md) |
| §13 | 도메인 | [domain-model.md](../02-design/domain-model.md), [erd.md](../02-design/erd.md) |
| §16 | 구현 순서 | [development-guide.md](../04-development/development-guide.md) |
| §15 | 미확정 | SPEC 원문만 |

## 2. FR ↔ UI-ID ↔ API (MVP)

UI 인벤토리: [03-ui/README.md](../03-ui/README.md). API: [api-spec.md](../02-design/api-spec.md).

| FR-ID | 요약 | UI-ID | API 그룹 |
|-------|------|-------|----------|
| FR-CRM-01 | 고객 CRUD·목록 | CRM-01 ~ CRM-04 | `API-CRM` |
| FR-CRM-02 | 가져오기 | CRM-05 | `API-CRM` import jobs |
| FR-CRM-03 | 수신 동의 | CRM-02, CRM-04 | `API-CRM` |
| FR-CRM-04 | 중복·가져오기 정책 | ADM-04, CRM-05 | `API-ACC` policy, import |
| FR-CRM-05 | 필드 정의·목록 컬럼 | CRM-01, ADM-04 | `API-CRM` customer-fields, list-columns |
| FR-SEG-01 | 세그먼트·추출 고객군 | SEG-01 ~ SEG-04 | `API-SEG` |
| FR-CAM-01 | 캠페인 운영 | CAM-01 ~ CAM-05 | `API-CAM` |
| FR-CAM-02 | 대상 스냅샷 | CAM-03, CAM-05 | `API-CAM` execute |
| FR-CAM-03 | Mock 성과 | CAM-05 | `API-CAM` results/events |
| FR-APR-01 | 승인 정책 | ADM-04, ADM-03, ADM-08 | `API-ACC` |
| FR-APR-02 | 승인 처리 | APR-01, APR-02, CAM-03 | `API-APR`, `API-CAM` approval |
| FR-DSH-01 | 인사이트 | DSH-01 | `API-DSH` insight |
| FR-DSH-02 | 회사 운영 | DSH-02 | `API-DSH` operations |
| FR-ACC-01 | 회사 계정 | ADM-01 ~ ADM-08 | `API-ACC` |
| FR-SYS-01 | 시스템 관리 | ADM-05 ~ ADM-07, AUTH-01 | `API-SYS`, `API-AUTH` |
| FR-AUD-01 | 감사 이력 | **UI 없음 (MVP)** | `API-AUD` (`GET /audit-logs`, 관리자 API만) |

인증 진입: **AUTH-01** → `API-AUTH`. 공통 셸: **COMMON-01 ~ 08**.

## 3. 갱신

FR·화면·API 추가 시 본 표와 [information-architecture.md](../01-planning/information-architecture.md) §4를 함께 수정한다.