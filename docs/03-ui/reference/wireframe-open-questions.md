# Wireframe 확정 전 검토 사항

- 문서 ID: `UI-REF-WIRE`
- 버전: 0.1
- 상태: **미확정 (참고용)** — Wireframe·UI 상세가 완전 확정되기 **전** 구현·추가 기획 시 참고한다.
- 원본 메모: 프로젝트 루트 [page.md](../../../page.md) (본 문서와 동기화)
- 상위 기획: [PROJECT_SPEC.md](../../../PROJECT_SPEC.md) 및 [requirements.md](../../01-planning/requirements.md)가 **확정 정책**이다. 본 문서와 SPEC이 다르면 **SPEC 우선**이며, 확정 시 SPEC·해당 UI md를 갱신한다.

## 사용 방법

1. 화면·COMMON·Design System 문서 작성·수정 시 아래 항목을 체크리스트로 활용한다.
2. 항목이 확정되면 `PROJECT_SPEC` 또는 `docs/01-planning` / 해당 `03-ui/**` 파일에 반영하고, 본 절에서 해당 행을 삭제하거나 「확정」으로 표시한다.
3. 구현 단계에서 임의로 정책을 확정하지 않는다.

---

## Campaign

| 항목 | 상태 | 검토 내용 |
|------|------|-----------|
| 채널 종류 | **확정** | MVP: EMAIL, SMS, KAKAO — [campaign-state-and-approval.md](../../01-planning/campaign-state-and-approval.md) §11, CAM-02 |
| 즉시 실행 | **확정** | 생성(CAM-02)과 실행 분리; CAM-03 「실행 요청」 |
| 승인 요청 | **확정** | 생성 직후 별도 요청 없음; 실행 요청에 승인 대기 포함 (SPEC §8.2) |
| 예약 캠페인 수정 | **확정** | APPROVED 전 CAM-04 수정; APPROVED 후 수정 불가 (SPEC §8.4) |
| 중지 캠페인 | **확정** | pause → PAUSED → resume 또는 cancel (API-CAM) |
| 클릭 지표 | **확정** | 주: CLICKED 이벤트 수 / 보조: 클릭 고객 수 — CAM-05 |
| 결과 데이터 Mock | **확정** | §8 Mock 전이; 상세 튜닝만 구현 시 보강 |

관련 UI: [CAM-02](../campaign/CAM-02-campaign-create.md), [CAM-03](../campaign/CAM-03-campaign-detail.md), [CAM-05](../campaign/CAM-05-campaign-report.md).  
관련 정책: [campaign-state-and-approval.md](../../01-planning/campaign-state-and-approval.md).

---

## Approve

| 항목 | 상태 | 검토 내용 |
|------|------|-----------|
| 승인 대기 요청 취소 | **확정** | 요청자, CAM-03 · `approval/cancel` (SPEC §8.3) |
| 승인 의견 입력 | **확정** | 승인 의견 선택; **반려 사유 필수** — APR-02 |
| 본인 캠페인 승인 | **확정** | 허용·명시적 액션·이력 (SPEC §3.6, APR-02) |

관련 UI: [APR-01](../approval/APR-01-approval-list.md), [APR-02](../approval/APR-02-approval-detail.md).

---

## Dashboard

| 항목 | 검토 내용 |
|------|-----------|
| 기본 조회 기간 | 최근 30일 또는 이번 달 |
| 발송 성공률 계산 | 발송 성공 / 전체 발송 시도 |
| 대상 고객 수 집계 | 캠페인별 대상 수 합계와 중복 제거 고객 수 구분 |
| 구성원별 통계 | 캠페인 생성자 기준 집계 |
| 사용량 한도 | 시스템 관리자가 설정한 회사별 한도 사용 |

관련 UI: [DSH-01](../dashboard/DSH-01-insight-dashboard.md), [DSH-02](../dashboard/DSH-02-company-dashboard.md).

---

## Common (치수·UX 제안)

| 항목 | 권장 기준 |
|------|-----------|
| 화면 기준 | Desktop First |
| Mobile Header 높이 | 48px |
| Sidebar 행 높이(로고·프로필) | 56px |
| Sidebar 너비 (Desktop) | 256px |
| Sidebar 너비 (Tablet 레일) | 56px |
| 콘텐츠 여백 | 24px |
| 카드 간격 | 16~24px |
| 기본 콘텐츠 배경 | 밝은 중립색 |
| 카드 배경 | 흰색 |
| 카드 모서리 | 8~12px |
| 버튼 높이 | 36~40px |
| 입력 필드 높이 | 40px |

확정 치수·토큰: [DESIGN-04-spacing-layout.md](../design-system/DESIGN-04-spacing-layout.md), [DESIGN-07-component-styles.md](../design-system/DESIGN-07-component-styles.md).

| 구분 | 검토 항목 | 제안 |
|------|-----------|------|
| Layout | PC·Tablet·Mobile | **확정** — 사이드바+콘텐츠 2열, Breadcrumb는 콘텐츠 상단 ([COMMON-01](../common/COMMON-01-layout.md)) |
| Sidebar | Tablet 아이콘 레일 | **확정** — `md`~`lg` 56px, `lg+` 256px ([COMMON-03](../common/COMMON-03-sidebar.md)) |
| Profile | 버튼 + 팝오버 | **확정** — 사이드바 하단 / Mobile 헤더 ([COMMON-03](../common/COMMON-03-sidebar.md) §3.4) |
| Modal | 외부 클릭 닫기 | 일반 모달 허용, 위험 작업 모달은 제한 |
| Table | 페이지당 표시 수 | 10 / 20 / 50 |
| Table | 전체 선택 | 현재 페이지 기준 |
| Form | 검증 시점 | Blur 및 Submit 시점 검증 |
| Feedback | Toast 유지 시간 | 약 3~5초 |
| Loading | Skeleton 사용 | 목록 및 Dashboard에 적용 |

관련: [common/](../common/) COMMON-01 ~ 08.

---

## CRM

| 구분 | 검토 항목 | 제안 / 방향 |
|------|-----------|-------------|
| 고객 식별 | 회사별 중복 기준 | 회사 관리자 설정 |
| 고객 삭제 | 논리 / 물리 | 논리 삭제 우선 |
| 고객 복구 | 삭제된 고객 재업로드 | 복구 정책 별도 정의 |
| 컬럼 설정 | 최대 표시 컬럼 수 | **확정**: 선택 컬럼 기본 10개(`CompanyPolicy.maxListColumns`, 고정 `id` 제외). 시스템 관리자 변경(1~50) |
| 고객 속성 | 사용자 정의 속성 | 회사별 속성 스키마 관리 |
| 수신 동의 | 동의 일자 및 출처 | 함께 기록 |
| 데이터 가져오기 | 오류 데이터 처리 | 오류 행 제외 후 성공 행 처리 |
| 데이터 가져오기 | 파일 크기 및 행 제한 | 서비스 정책에서 설정 |
| 개인정보 | 삭제 요청 처리 | 보존 기간 및 파기 정책 별도 정의 |

관련 UI: [crm/](../crm/).

---

## Segment (SEG)

| 구분 | 검토 항목 | 권장 방향 |
|------|-----------|-----------|
| 조건 설정 | 중첩 조건 그룹 | MVP에서는 1단계 그룹만 지원 |
| 조건 설정 | 최대 조건 수 | 초기에는 조건 수 제한 적용 |
| 세그먼트 | 동일 세그먼트명 허용 | 회사 내 중복 방지 권장 |
| 세그먼트 | 조건 없이 저장 | 저장 불가 (최소 1 predicate) |
| 세그먼트 | 세그먼트 복제 | 향후 기능 |
| 세그먼트 | 세그먼트 삭제 | 연결 `CustomerGroup`·캠페인 참조 여부 확인 |
| 재추출 | 기존 목록 교체 | 사용자 확인 후 갱신 |
| 성능 | 대량 고객 추출 | 비동기 처리 검토 |
| 캠페인 연계 | 실행 전 세그먼트 변경 | 새 `CustomerGroup` 생성 정책 |

관련 UI: [segment/](../segment/).