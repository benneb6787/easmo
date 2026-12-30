# 데이터베이스 스키마

- 문서 ID: `DOC-05-DB`
- 버전: 0.3
- DBMS: **PostgreSQL**
- ORM: **Prisma 7** (`server/prisma/schema.prisma`, `prisma7.config.ts`)
- 관련: [domain-model.md](./domain-model.md), [erd.md](./erd.md), [../04-development/development-guide.md](../04-development/development-guide.md)

> **현재 DB**: 아래 §3 모델이 `server/prisma/schema.prisma`에 반영됨. 마이그레이션 `0_init`(Book/Review) → `20251212195000_easmo_schema`.

## 1. 규칙

- 회사 소속 테이블은 `companyId` FK + 조회 시 필수 필터.
- `createdAt`, `updatedAt` 기본 포함 (이벤트·이력 테이블은 `createdAt`만인 경우 명시).
- PK: 문자열 `cuid()` 또는 `uuid` — 구현 시 Prisma `@default(cuid())` 권장.
- 논리 삭제: `Customer.deletedAt`, `Customer.status`.

## 확인사항

- [ ] **RLS(Row Level Security) 등록 (추후)** — PostgreSQL를 **Supabase** 등 PostgREST·Data API로 테이블이 노출될 수 있는 환경에서 운영할 때, 앱 스키마(기본 `public`) 테이블마다 RLS **활성화**와 **정책(Policy)** 이 필요하다. RLS만 켜고 정책이 없으면 `anon`/`authenticated` 역할 접근이 전부 막히므로, 정책을 함께 설계·적용할 것. EASMO는 서버(Express + Prisma)에서 `companyId` 기준 테넌트 필터를 유지하되, DB 단에서 회사별 행 격리를 보강하는 용도로 RLS를 검토한다. 정책 설계는 [authentication-and-authorization.md](../04-development/authentication-and-authorization.md) 및 [domain-model.md](./domain-model.md)의 테넌트 규칙과 맞출 것. (학습·로컬 전용 DB만 쓰고 Data API를 쓰지 않는 경우에도, 배포 전 체크리스트로 남긴다.)

## 2. 테이블 개요

| 테이블 | 용도 |
|--------|------|
| `Company` | 테넌트 |
| `User` | 계정 |
| `CompanyUser` | 소속·역할 |
| `UserPermission` | 승인 권한 등 |
| `CompanyPolicy` | 회사 정책 (승인·중복 식별·가져오기·`maxListColumns` 등) |
| `CompanyCustomerField` | 회사별 고객 필드 정의 (라벨·타입·code↔label) |
| `CompanyListColumn` | 고객 목록 표시 컬럼 순서 (`fieldKey` 참조) |
| `ServicePolicy` | 시스템 정책 스냅샷 |
| `Customer` | 고객 |
| `CustomerAttribute` | 추가 속성 |
| `CustomerConsent` | 수신 동의 |
| `Segment` | 세그먼트 (조건 묶음) |
| `CustomerGroup` | 추출 고객군 (세그먼트 조건 평가 결과·캠페인 대상 목록) |
| `CustomerGroupMember` | 추출 고객군 멤버 |
| `CustomerImportJob` | 가져오기 작업 (파일·만료·매핑 summary) |
| `CustomerImportColumn` | 가져오기 파일 헤더(컬럼) 스테이징 |
| `CustomerImportStagingRow` | 가져오기 원본 행 스테이징 (`values` Json) |
| `CustomerImportRow` | 가져오기 실행 후 행별 결과 |
| `Campaign` | 캠페인 |
| `CampaignAudience` | 실행 대상 스냅샷 |
| `CampaignAudienceMember` | 스냅샷 멤버 (PII 최소/식별자) |
| `CampaignEvent` | Mock 이벤트 |
| `CampaignApproval` | 현재 승인 요청 |
| `CampaignApprovalHistory` | 승인 이력 |
| `AuditLog` | 감사 |
| `ImpersonationSession` | 대리 접속 |

## 3. Prisma 모델 (목표)

아래는 EASMO 목표 스키마이다. `server/prisma/schema.prisma`에 반영할 때 generator·datasource는 기존 Prisma 7 설정을 유지한다.

```prisma
enum Role {
  SYSTEM_ADMIN
  COMPANY_ADMIN
  MEMBER
}

enum CustomerStatus {
  ACTIVE
  DELETED
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  RUNNING
  COMPLETED
  PAUSED
  CANCELLED
}

enum ApprovalStatus {
  NONE
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}

enum ConsentChannel {
  EMAIL
  SMS
  KAKAO
}

enum ConsentStatus {
  OPT_IN
  OPT_OUT
}

enum CampaignEventType {
  TARGETED
  SENT
  DELIVERED
  FAILED
  CLICKED
}

enum ImportJobStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum DuplicateHandling {
  UPDATE
  SKIP
}

enum FieldStorageKind {
  CORE
  ATTRIBUTE
  CONSENT
}

enum FieldDataType {
  TEXT
  NUMBER
  DATE
  DATETIME
  BOOLEAN
  ENUM
}

model Company {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  users            CompanyUser[]
  policy           CompanyPolicy?
  customerFields   CompanyCustomerField[]
  listColumns      CompanyListColumn[]
  customers        Customer[]
  segments         Segment[]
  customerGroups   CustomerGroup[]
  campaigns        Campaign[]
  importJobs       CustomerImportJob[]
  auditLogs        AuditLog[]
  sessions         Session[]
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  companies CompanyUser[]
  sessions  Session[]
}

model Session {
  id            String   @id @default(cuid())
  tokenHash     String   @unique
  userId        String
  companyId     String
  companyUserId String
  expiresAt     DateTime
  createdAt     DateTime @default(now())

  user        User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  company     Company     @relation(fields: [companyId], references: [id], onDelete: Cascade)
  companyUser CompanyUser @relation(fields: [companyUserId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([companyUserId])
  @@index([companyId])
  @@index([expiresAt])
}

model CompanyUser {
  id        String   @id @default(cuid())
  companyId String
  userId    String
  role      Role
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  company     Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
  user        User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  permissions UserPermission?
  sessions    Session[]

  @@unique([companyId, userId])
  @@index([companyId])
  @@index([userId])
}

model UserPermission {
  id            String  @id @default(cuid())
  companyUserId String  @unique
  canApproveCampaign Boolean @default(true)

  companyUser CompanyUser @relation(fields: [companyUserId], references: [id], onDelete: Cascade)
}

model CompanyPolicy {
  id                     String            @id @default(cuid())
  companyId              String            @unique
  approvalRequired       Boolean           @default(false)
  customerIdentifierField String           @default("externalId")
  importDuplicateHandling DuplicateHandling @default(UPDATE)
  maxListColumns         Int               @default(10)

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
}

model CompanyCustomerField {
  id             String           @id @default(cuid())
  companyId      String
  fieldKey       String
  label          String
  storageKind    FieldStorageKind
  dataType       FieldDataType    @default(TEXT)
  options        Json?
  coreColumn     String?
  consentChannel ConsentChannel?
  segmentable    Boolean          @default(true)
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)

  @@unique([companyId, fieldKey])
  @@index([companyId, storageKind])
}

model CompanyListColumn {
  id         String @id @default(cuid())
  companyId  String
  fieldKey   String
  sortOrder  Int

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)

  @@unique([companyId, fieldKey])
  @@index([companyId])
}

model Customer {
  id          String         @id @default(cuid())
  companyId   String
  externalId  String
  name        String
  email       String?
  phone       String?
  status      CustomerStatus @default(ACTIVE)
  deletedAt   DateTime?
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt

  company    Company             @relation(fields: [companyId], references: [id], onDelete: Cascade)
  attributes CustomerAttribute[]
  consents   CustomerConsent[]
  groupMembers CustomerGroupMember[]
  audienceMembers CampaignAudienceMember[]

  @@unique([companyId, externalId])
  @@index([companyId, status])
  @@index([companyId, email])
  @@index([companyId, phone])
}

model CustomerAttribute {
  id         String @id @default(cuid())
  companyId  String
  customerId String
  key        String
  value      String?

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@unique([customerId, key])
  @@index([companyId, key])
}

// `key` = CompanyCustomerField.fieldKey (storageKind ATTRIBUTE). `value` = canonical(raw) 저장값.

model CustomerConsent {
  id         String         @id @default(cuid())
  companyId  String
  customerId String
  channel    ConsentChannel
  status     ConsentStatus
  agreedAt   DateTime?
  revokedAt  DateTime?
  source     String?
  createdAt  DateTime       @default(now())
  updatedAt  DateTime       @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@unique([customerId, channel])
  @@index([companyId])
}

model Segment {
  id                       String    @id @default(cuid())
  companyId                String
  name                     String
  description              String?
  conditionDefinition      Json
  conditionSummary         String?
  lastEvaluatedMemberCount Int?
  lastEvaluatedAt          DateTime?
  createdById              String?
  createdAt                DateTime  @default(now())
  updatedAt                DateTime  @updatedAt

  company        Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
  customerGroups CustomerGroup[]

  @@index([companyId])
}

model CustomerGroup {
  id             String   @id @default(cuid())
  companyId      String
  segmentId      String
  memberCount    Int      @default(0)
  materializedAt DateTime @default(now())
  createdAt      DateTime @default(now())

  company   Company               @relation(fields: [companyId], references: [id], onDelete: Cascade)
  segment   Segment               @relation(fields: [segmentId], references: [id], onDelete: Restrict)
  members   CustomerGroupMember[]
  campaigns Campaign[]

  @@index([companyId])
  @@index([segmentId])
}

model CustomerGroupMember {
  id              String   @id @default(cuid())
  companyId       String
  customerGroupId String
  customerId      String
  createdAt       DateTime @default(now())

  group    CustomerGroup @relation(fields: [customerGroupId], references: [id], onDelete: Cascade)
  customer Customer      @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@unique([customerGroupId, customerId])
  @@index([companyId])
}

model CustomerImportJob {
  id               String          @id @default(cuid())
  companyId        String
  status           ImportJobStatus @default(PENDING)
  fileName         String
  storedFileName   String
  originalFileName String
  fileKind         ImportFileKind
  csvDelimiter     String          @default(",")
  dataRowCount     Int             @default(0)
  expiresAt        DateTime
  summary          Json?
  createdById      String?
  createdAt        DateTime        @default(now())
  updatedAt        DateTime        @updatedAt

  company      Company                    @relation(fields: [companyId], references: [id], onDelete: Cascade)
  rows         CustomerImportRow[]
  columns      CustomerImportColumn[]
  stagingRows  CustomerImportStagingRow[]

  @@index([companyId])
  @@index([expiresAt])
}

model CustomerImportColumn {
  id          String @id @default(cuid())
  jobId       String
  columnIndex Int
  header      String

  job CustomerImportJob @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@unique([jobId, columnIndex])
  @@index([jobId])
}

model CustomerImportStagingRow {
  id        String @id @default(cuid())
  jobId     String
  rowNumber Int
  values    Json

  job CustomerImportJob @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@unique([jobId, rowNumber])
  @@index([jobId])
}

model CustomerImportRow {
  id        String @id @default(cuid())
  jobId     String
  rowNumber Int
  outcome   String
  message   String?

  job CustomerImportJob @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@index([jobId])
}

model Campaign {
  id              String         @id @default(cuid())
  companyId       String
  customerGroupId String
  name            String
  channel         ConsentChannel
  scheduledAt     DateTime?
  content         String
  status          CampaignStatus @default(DRAFT)
  settings        Json?
  createdById     String?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  company       Company        @relation(fields: [companyId], references: [id], onDelete: Cascade)
  customerGroup CustomerGroup  @relation(fields: [customerGroupId], references: [id])
  audiences     CampaignAudience[]
  events        CampaignEvent[]
  approval      CampaignApproval?
  approvalHistory CampaignApprovalHistory[]

  @@index([companyId, status])
}

model CampaignAudience {
  id         String   @id @default(cuid())
  companyId  String
  campaignId String
  snapshotAt DateTime @default(now())
  memberCount Int

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  members  CampaignAudienceMember[]

  @@index([campaignId])
}

model CampaignAudienceMember {
  id         String @id @default(cuid())
  audienceId String
  customerId String
  snapshot   Json

  audience CampaignAudience @relation(fields: [audienceId], references: [id], onDelete: Cascade)
  customer Customer           @relation(fields: [customerId], references: [id])

  @@index([audienceId])
}

model CampaignEvent {
  id         String            @id @default(cuid())
  companyId  String
  campaignId String
  customerId String?
  type       CampaignEventType
  payload    Json?
  createdAt  DateTime          @default(now())

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  @@index([campaignId, type])
  @@index([companyId, createdAt])
}

model CampaignApproval {
  id                 String         @id @default(cuid())
  companyId          String
  campaignId         String         @unique
  status             ApprovalStatus @default(NONE)
  requestedById      String?
  requestedAt        DateTime?
  decidedById        String?
  decidedAt          DateTime?
  rejectReason       String?
  campaignSnapshot   Json?

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  @@index([companyId, status])
}

model CampaignApprovalHistory {
  id               String         @id @default(cuid())
  companyId        String
  campaignId       String
  status           ApprovalStatus
  actorId          String?
  note             String?
  campaignSnapshot Json?
  createdAt        DateTime       @default(now())

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  @@index([campaignId])
}

model AuditLog {
  id         String   @id @default(cuid())
  companyId  String?
  actorId    String?
  action     String
  targetType String?
  targetId   String?
  metadata   Json?
  createdAt  DateTime @default(now())

  company Company? @relation(fields: [companyId], references: [id])

  @@index([companyId, createdAt])
}

model ImpersonationSession {
  id              String    @id @default(cuid())
  systemAdminId   String
  targetCompanyId String
  targetUserId    String
  startedAt       DateTime  @default(now())
  endedAt         DateTime?

  @@index([systemAdminId])
}

model ServicePolicy {
  id        String   @id @default(cuid())
  key       String   @unique
  value     Json
  updatedAt DateTime @updatedAt
}
```

### 3.1 `Segment.conditionDefinition` (JSON 계약)

SEG-02 조건 빌더와 동일한 구조. 루트는 그룹 간 결합 방식과 그룹 배열을 가진다.

```json
{
  "logic": "AND",
  "groups": [
    {
      "logic": "AND",
      "predicates": [
        {
          "source": "core",
          "field": "email",
          "operator": "EXISTS",
          "value": null
        },
        {
          "source": "attribute",
          "field": "grade",
          "operator": "EQ",
          "value": "VIP"
        }
      ]
    }
  ]
}
```

| 필드 | 설명 |
|------|------|
| `logic` | 그룹 간 `AND` \| `OR` |
| `groups[].logic` | 그룹 내 조건 간 `AND` \| `OR` |
| `predicates[].source` | `core` \| `attribute` (`CustomerAttribute.key`) \| `consent` (`fieldKey` + 채널) — `CompanyCustomerField`와 동일 `fieldKey` |
| `predicates[].operator` | `EQ`, `NEQ`, `CONTAINS`, `NOT_CONTAINS`, `GT`, `GTE`, `LT`, `LTE`, `BEFORE`, `AFTER`, `BETWEEN`, `EXISTS`, `NOT_EXISTS` 등 (UI·타입별 매핑은 API 검증) |

`conditionSummary`는 서버가 위 JSON으로부터 생성해 캐시할 수 있다. `lastEvaluatedMemberCount`·`lastEvaluatedAt`은 `POST /segments/preview` 또는 저장 전 평가 시 갱신한다.

### 3.2 세그먼트와 추출 고객군

| 개념 | 테이블 | 역할 |
|------|--------|------|
| 세그먼트 | `Segment` | 조건 묶음. 목록에 고객 수·조건 추출일은 **평가 캐시**로 표시 |
| 추출 고객군 | `CustomerGroup` + `CustomerGroupMember` | 캠페인 등록·수정 시 세그먼트를 평가해 **그 시점 고객 목록 고정** |
| 캠페인 실행 스냅샷 | `CampaignAudience` | 실행 시점 대상 보존 (기존과 동일) |

MVP: 캠페인 `DRAFT` 저장 시 선택한 `segmentId`로 조건 평가 → `CustomerGroup` 생성 → `Campaign.customerGroupId` 연결. 세그먼트 조건을 바꿔도 기존 `CustomerGroup`·`CampaignAudience`는 자동 변경하지 않는다.

### 3.3 고객 필드 정의·표시값 (raw / display)

| 개념 | 저장 | 표시 |
|------|------|------|
| **fieldKey** | API·`CompanyListColumn`·세그먼트 predicate 필드명 | 컬럼 헤더는 `CompanyCustomerField.label` |
| **raw** | `Customer` 컬럼 / `CustomerAttribute.value` / `CustomerConsent.status` 등 | — |
| **display** | DB 컬럼 없음 | 서버가 필드 정의로 계산해 목록·상세 API에 포함 |

`CompanyCustomerField.options` (ENUM·동의·상태 등):

```json
[
  { "code": "VIP", "label": "VIP" },
  { "code": "NORMAL", "label": "일반" }
]
```

| `storageKind` | 데이터 위치 | 비고 |
|---------------|-------------|------|
| `CORE` | `Customer` (`coreColumn`: `name`, `email`, `status` …) | 시스템 기본 필드도 회사별 라벨·enum 옵션 정의 가능 |
| `ATTRIBUTE` | `CustomerAttribute` (`key` = `fieldKey`) | 가져오기·폼은 raw 저장 |
| `CONSENT` | `CustomerConsent` (`consentChannel`) | `dataType`·`options`으로 OPT_IN/OUT 표시문구 |

`CompanyListColumn.fieldKey`는 동일 회사의 `CompanyCustomerField.fieldKey`만 선택 가능 (목록에 **어떤 필드를 몇 번째에** 넣을지).

표시값 규칙 (MVP):

- `TEXT` / `NUMBER` / 날짜: `display` = 포맷 적용 raw (없으면 `—`)
- `ENUM`: `options`에서 `code` 매칭 → `label`, 없으면 raw 그대로
- 가져오기: 파일 값 → import 매핑 단계에서 **raw(code)** 로 정규화 후 저장

## 4. 인덱스·성능

- 목록 API: `companyId` + 상태·일자 복합 인덱스.
- 고객 검색: `name`은 MVP에서 `ILIKE` 또는 추후 전문 검색; 이메일·전화 인덱스 활용.
- 대량 가져오기·이벤트: 배치 insert; `CampaignEvent`는 캠페인·기간 단위 집계 쿼리 고려.

## 5. 마이그레이션 전략

1. 개발 DB에서 샘플 `Book`/`Review` 제거 마이그레이션 (또는 신규 DB).
2. 위 모델을 단계적으로 추가 (Tenant → Customer → Segment / CustomerGroup → Campaign).
3. Prisma 7: `prisma migrate dev` / `prisma generate` — 기존 `adapter-pg` 클라이언트 경로 유지.

## 6. 삭제 정책

- `Customer`: 논리 삭제; FK 있는 이력·스냅샷은 보존.
- `Campaign`: 실행 이력 있으면 물리 삭제 금지 (SPEC §7.5).
- `Company` 삭제: MVP에서 시스템 관리자 제한 동작으로 정의 (운영 정책은 SPEC 확정 후 반영).