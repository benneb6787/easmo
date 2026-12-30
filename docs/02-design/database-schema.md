# 데이터베이스 스키마

- 문서 ID: `DOC-05-DB`
- 버전: 0.1
- DBMS: **PostgreSQL**
- ORM: **Prisma 7** (`server/prisma/schema.prisma`, `prisma7.config.ts`)
- 관련: [domain-model.md](./domain-model.md), [erd.md](./erd.md), [../04-development/development-guide.md](../04-development/development-guide.md)

> **현재 DB**: 학습용 `Book`/`Review`만 존재. EASMO 도입 시 **별도 마이그레이션**으로 대체한다.

## 1. 규칙

- 회사 소속 테이블은 `companyId` FK + 조회 시 필수 필터.
- `createdAt`, `updatedAt` 기본 포함 (이벤트·이력 테이블은 `createdAt`만인 경우 명시).
- PK: 문자열 `cuid()` 또는 `uuid` — 구현 시 Prisma `@default(cuid())` 권장.
- 논리 삭제: `Customer.deletedAt`, `Customer.status`.

## 2. 테이블 개요

| 테이블 | 용도 |
|--------|------|
| `Company` | 테넌트 |
| `User` | 계정 |
| `CompanyUser` | 소속·역할 |
| `UserPermission` | 승인 권한 등 |
| `CompanyPolicy` | 회사 정책 |
| `CompanyListColumn` | 목록 컬럼 |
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

model Company {
  id        String   @id @default(cuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  users            CompanyUser[]
  policy           CompanyPolicy?
  listColumns      CompanyListColumn[]
  customers        Customer[]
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

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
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

model CustomerGroup {
  id                  String   @id @default(cuid())
  companyId           String
  name                String
  description         String?
  conditionDefinition Json
  memberCount         Int      @default(0)
  createdById         String?
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  company  Company               @relation(fields: [companyId], references: [id], onDelete: Cascade)
  members  CustomerGroupMember[]
  campaigns Campaign[]

  @@index([companyId])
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

## 4. 인덱스·성능

- 목록 API: `companyId` + 상태·일자 복합 인덱스.
- 고객 검색: `name`은 MVP에서 `ILIKE` 또는 추후 전문 검색; 이메일·전화 인덱스 활용.
- 대량 가져오기·이벤트: 배치 insert; `CampaignEvent`는 캠페인·기간 단위 집계 쿼리 고려.

## 5. 마이그레이션 전략

1. 개발 DB에서 샘플 `Book`/`Review` 제거 마이그레이션 (또는 신규 DB).
2. 위 모델을 단계적으로 추가 (Tenant → Customer → Segment → Campaign).
3. Prisma 7: `prisma migrate dev` / `prisma generate` — 기존 `adapter-pg` 클라이언트 경로 유지.

## 6. 삭제 정책

- `Customer`: 논리 삭제; FK 있는 이력·스냅샷은 보존.
- `Campaign`: 실행 이력 있으면 물리 삭제 금지 (SPEC §7.5).
- `Company` 삭제: MVP에서 시스템 관리자 제한 동작으로 정의 (운영 정책은 SPEC 확정 후 반영).