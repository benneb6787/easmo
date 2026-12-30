# ADM-07. 서비스 정책 관리 (Service Policies)

## 1. 화면 개요

| 구분 | 상세 내용 |
|---|---|
| 화면 ID | ADM-07 |
| 화면명 | 서비스 정책 관리 |
| 화면 목적 | 회사별 한도·플랜 등 서비스 전역 정책 조회 및 수정 |
| 라우트 | `/admin/policies`, `/admin/policies/[policyKey]` |
| 레이아웃 | 시스템 관리 `(admin)` 전용 셸 |
| 진입 경로 | 시스템 관리자 사이드바 → 서비스 정책 관리 |
| 접근 권한 | SYSTEM_ADMIN |
| 관련 API | `GET/PATCH /api/v1/admin/policies/:key` ([api-spec.md](../../02-design/api-spec.md) §9) |

SPEC §12.2 예상 정책: 회사별 최대 고객 수, 계정 수, 월간 캠페인 한도 등 (**과금·한도 항목은 SPEC 미확정**). **고객 목록 선택 컬럼 상한**은 `ServicePolicy`가 아니라 회사별 `CompanyPolicy.maxListColumns`(기본 10, 시스템 관리자만 변경).

## 2. Wireframe (초안)

```text
┌──────────────────┬───────────────────────────────────────────────────┐
│ [Logo] EASMO     │ 서비스 정책                                        │
│  ◇ 메뉴 …        │ ┌─────────────────────────────────────────────────┐ │
│ [👤] 프로필 ▼    │ │ 정책 키          │ 설명           │ [상세]     │ │
│                  │ │ (서비스 전역 한도 예시) │ … │            │ │
│                  │ └─────────────────────────────────────────────────┘ │
└──────────────────┴───────────────────────────────────────────────────┘

※ 공통 크롬: [COMMON-01](../common/COMMON-01-layout.md) (PC·Tablet·Mobile)
```

## 3. 범위 (MVP)

- 정책 키 목록 → 상세에서 값 수정
- 회사별 override가 필요하면 ADM-05 회사 상세와 연동 (상세 설계 시 보강)

## 4. 미확정

한도·과금 모델은 [wireframe-open-questions.md](../reference/wireframe-open-questions.md) 및 SPEC §12.2 확정 후 필드 확장.