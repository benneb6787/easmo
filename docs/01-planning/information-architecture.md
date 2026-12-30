# IA 및 화면 구조 명세

- 문서 ID: `DOC-02-IA`
- 버전: 0.1
- 기준: PROJECT_SPEC §4
- 관련: [../03-ui/README.md](../03-ui/README.md), [user-flow.md](./user-flow.md)

> **현재 코드베이스**: `web/app`에 도메인 라우트 없음. 아래 URL은 Next.js App Router **목표 경로**이다.

## 1. 레이아웃 원칙

- **앱 셸**: 좌측 사이드바(역할별 메뉴) + 상단 바(사용자·회사 컨텍스트).
- **대리 접속**: 시스템 관리자가 회사 사용자로 접속 시 상단 **고정 배너** (SPEC §12.3).
- 사이드바에는 **최상위 메뉴만**; 목록·상세·등록·수정·결과는 해당 메뉴 하위 **내부 화면**.
- 복수 역할: 메뉴 합산, 통합 순서, 중복 메뉴 없음.

## 2. 역할별 사이드바

### 2.1 일반 사용자 (`MEMBER`)

| 순서 | 메뉴 | 조건 |
|------|------|------|
| 1 | 고객 관리 | 항상 |
| 2 | 세그먼트 관리 | 항상 |
| 3 | 캠페인 관리 | 항상 |
| 4 | 캠페인 승인 | `CAN_APPROVE_CAMPAIGN` |
| — | 구분선 | |
| 5 | 인사이트 대시보드 | 항상 |

### 2.2 회사 관리자 (`COMPANY_ADMIN`)

| 순서 | 메뉴 |
|------|------|
| 1 | 고객 관리 |
| 2 | 계정 및 권한 관리 |
| — | 구분선 |
| 3 | 회사 운영 Dashboard |

### 2.3 회사 관리자 + 일반 사용자

순서: 고객 관리 → 세그먼트 → 캠페인 → 캠페인 승인(권한 시) → 계정 및 권한 → 구분선 → 인사이트 → 회사 운영.

### 2.4 시스템 관리자 (`SYSTEM_ADMIN`)

| 순서 | 메뉴 |
|------|------|
| 1 | 회사 관리 |
| 2 | 계정 및 권한 관리 |
| 3 | 서비스 정책 관리 |

시스템 관리 영역은 **별도 레이아웃 그룹** `(admin)` 권장.

## 3. 라우트 맵 (Next.js App Router)

### 3.1 테넌트 앱 `(app)`

인증된 회사 사용자용. 경로 prefix `/app` 제안.

| 메뉴 | 내부 화면 | UI-ID | 경로 (제안) |
|------|-----------|-------|-------------|
| 고객 관리 | 고객 목록 | CRM-01 | `/app/customers` |
| | 고객 상세 | CRM-02 | `/app/customers/[customerId]` |
| | 고객 등록 | CRM-03 | `/app/customers/new` |
| | 고객 수정 | CRM-04 | `/app/customers/[customerId]/edit` *(Web MVP: [CRM-02](../03-ui/crm/CRM-02-customer-detail.md) 상세에서 편집, `/edit` 미구현)* |
| | 데이터 가져오기·결과 | CRM-05 | `/app/customers/import` *(IA; **Web:** `/customers/upload`)* |
| 세그먼트 | 목록 | SEG-01 | `/app/segments` |
| | 생성 | SEG-02 | `/app/segments/new` |
| | 상세 | SEG-03 | `/app/segments/[segmentId]` |
| | 수정 | SEG-04 | `/app/segments/[segmentId]/edit` |
| 캠페인 | 목록 | CAM-01 | `/app/campaigns` |
| | 등록 | CAM-02 | `/app/campaigns/new` |
| | 상세 | CAM-03 | `/app/campaigns/[campaignId]` |
| | 수정 | CAM-04 | `/app/campaigns/[campaignId]/edit` |
| | 실행 결과 | CAM-05 | `/app/campaigns/[campaignId]/results` |
| 캠페인 승인 | 대기 목록 | APR-01 | `/app/approvals` |
| | 승인 상세 | APR-02 | `/app/approvals/[approvalId]` |
| 계정 및 권한 | 계정 목록 | ADM-01 | `/app/settings/accounts` |
| | 계정 상세 | ADM-02 | `/app/settings/accounts/[userId]` |
| | 계정 등록 | ADM-03 | `/app/settings/accounts/new` |
| | 계정 수정 | ADM-08 | `/app/settings/accounts/[userId]/edit` |
| | 승인 권한·회사 설정 | ADM-04 | `/app/settings/company` (계정 메뉴 하위 통합) |
| 인사이트 | 대시보드 | DSH-01 | `/app/dashboard/insight` |
| 회사 운영 | Dashboard | DSH-02 | `/app/dashboard/operations` |

회사 관리자 전용 설정(승인 on/off, 중복 키, 가져오기 정책, 목록 컬럼)은 **계정 및 권한 관리** 하위 **ADM-04** (`/app/settings/company`)에 배치한다. (별도 최상위 「회사 설정」 메뉴 없음)

UI-ID 정의: [03-ui/README.md](../03-ui/README.md).

### 3.2 시스템 관리 `(admin)`

| 메뉴 | 화면 | UI-ID | 경로 |
|------|------|-------|------|
| 회사 관리 | 목록/상세/등록/수정 | ADM-05 | `/admin/companies`, `/admin/companies/[id]`, `.../new` |
| 계정 및 권한 | 전역 계정 | ADM-06 | `/admin/accounts` (UI 명세 예정) |
| 서비스 정책 | 목록/상세 | ADM-07 | `/admin/policies`, `/admin/policies/[id]` (UI 명세 예정) |

### 3.3 인증·공통

| 화면 | UI-ID | 경로 |
|------|-------|------|
| 로그인 | AUTH-01 | `/login` |
| 루트 리다이렉트 | — | `/` → 역할에 맞는 홈 (`/app/...` 또는 `/admin/...`) |

명세: [AUTH-01-login.md](../03-ui/auth/AUTH-01-login.md).

## 4. 내부 화면 ↔ SPEC §4.5

PROJECT_SPEC §4.5 상위 메뉴·내부 화면과 UI-ID 대응. 상세 Wireframe·API는 [03-ui/README.md](../03-ui/README.md).

| 상위 메뉴 (SPEC §4.5) | 내부 화면 | UI-ID |
|----------------------|-----------|-------|
| 고객 관리 | 고객 목록 | CRM-01 |
| | 고객 상세 | CRM-02 |
| | 고객 등록 | CRM-03 |
| | 고객 수정 | CRM-04 |
| | 데이터 가져오기·결과 | CRM-05 |
| 세그먼트 관리 | 목록 / 생성 / 상세 / 수정 | SEG-01 ~ SEG-04 |
| 캠페인 관리 | 목록 / 등록 / 상세 / 수정 / 실행 결과 | CAM-01 ~ CAM-05 |
| 캠페인 승인 | 대기 목록 / 승인 상세(승인·반려) | APR-01, APR-02 |
| 계정 및 권한 관리 | 계정 목록 / 상세 / 등록 / 수정 | ADM-01, ADM-02, ADM-03, ADM-08 |
| | 회사 설정(승인·고객 정책 등) | ADM-04 |
| 회사 관리 (시스템) | 목록·상세·등록·수정 | ADM-05 |
| | 전역 계정 | ADM-06 |
| 서비스 정책 관리 | 목록·상세·수정 | ADM-07 |
| (인증) | 로그인 | AUTH-01 |
| (공통) | 레이아웃·헤더·사이드바 등 | COMMON-01 ~ 08 |

## 5. 네비게이션 규칙

- 목록 → 행 클릭 → 상세.
- 상세/목록의 「등록」「수정」「가져오기」「결과」는 동일 메뉴 트리 내 push.
- 캠페인 승인 메뉴 배지: 현재 사용자가 처리 가능한 `PENDING` 건수 (SPEC §8.6).
- 세그먼트 상세·목록에서 「이 세그먼트로 캠페인 만들기」→ `/app/campaigns/new?segmentId=`.

## 6. 화면 계층 다이어그램

```mermaid
flowchart TB
  subgraph appShell [AppShell]
    Sidebar[Sidebar]
    TopBar[TopBar]
    Content[PageContent]
  end
  Sidebar --> Customers[고객관리]
  Sidebar --> Segments[세그먼트]
  Sidebar --> Campaigns[캠페인]
  Sidebar --> Approvals[캠페인승인]
  Sidebar --> Accounts[계정및권한]
  Sidebar --> DashInsight[인사이트]
  Sidebar --> DashOps[회사운영]
  Customers --> CList[목록]
  CList --> CDetail[상세]
  CList --> CImport[가져오기]
  Campaigns --> CamList[목록]
  CamList --> CamDetail[상세]
  CamDetail --> CamResult[실행결과]
```