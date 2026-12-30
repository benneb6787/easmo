# API 명세

- 문서 ID: `DOC-06-API`
- 버전: 0.1
- 런타임: `server` (Express 5)
- 관련: [database-schema.md](./database-schema.md), [../01-planning/campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md)

> **목표 명세** vs **구현 현황**: 본 문서는 설계·전체 API 목록. 실제 동작·쿼리 파라미터·예시는 [api-implemented.md](./api-implemented.md)를 따른다.

## 1. 공통

### 1.1 베이스 URL

- 경로 prefix: `/api/v1`
- 호스트·포트는 환경 설정으로 지정 (예: 개발 시 `server` 프로세스가 리슨하는 주소).
- `web`은 환경 변수로 API 베이스 URL을 주입해 호출한다.

### 1.2 인증·컨텍스트

모든 `/api/v1` 요청(로그인·헬스 제외)은 인증 필요.

요청 컨텍스트 (서버가 세션/토큰에서 복원):

| 필드 | 설명 |
|------|------|
| `userId` | 현재 사용자 |
| `companyId` | 활성 테넌트 |
| `roles` | `Role[]` |
| `permissions` | 예: `canApproveCampaign` |

- 클라이언트가 보낸 `companyId` 단독 신뢰 금지 (SPEC §14).
- 대리 접속 시 `impersonationSessionId` 및 원 관리자 ID를 컨텍스트에 포함.

### 1.3 응답 형식

성공:

```json
{
  "data": {},
  "meta": { "page": 1, "pageSize": 20, "total": 100 }
}
```

실패:

```json
{
  "error": {
    "code": "40000001",
    "message": "companyId 쿼리 파라미터가 필요합니다.",
    "details": []
  }
}
```

- `error.code`: **앞 2자리(유형) + 뒤 6자리(숫자)** 8자. 유형별 코드·메시지는 [api-error-codes.md](./api-error-codes.md) 참고.
- HTTP 상태: `400` 검증, `401` 미인증, `403` 권한, `404` 없음, `409` 상태 충돌(중복 승인 요청 등), `500` 서버. `code`의 앞 2자리와 HTTP는 대응 관계를 맞춘다(예: `40xxxxxx` → 400).

### 1.4 페이지네이션

쿼리: `page`, `pageSize` (기본 20, 최대 100). 목록 `meta.total` 포함.

## 2. 인증 `API-AUTH`

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/v1/auth/login` | 로그인 |
| POST | `/api/v1/auth/logout` | 로그아웃 |
| GET | `/api/v1/auth/me` | 내 정보·역할·권한·회사 목록 |
| PATCH | `/api/v1/auth/password` | 로그인 사용자 비밀번호 변경 (현재 비밀번호 확인) |
| POST | `/api/v1/auth/switch-company` | 활성 회사 전환 (복수 소속 시) |

## 3. 고객 `API-CRM`

권한: 조회 `MEMBER|COMPANY_ADMIN`, 변경 `COMPANY_ADMIN`.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/customers` | 목록·검색·필터·정렬 (아래 §3.1 응답) |
| POST | `/api/v1/customers` | 등록 |
| GET | `/api/v1/customers/:id` | 상세 (필드별 `raw`·`display`, 속성·동의·이력) |
| PATCH | `/api/v1/customers/:id` | 수정 (body는 **raw** 값) |
| DELETE | `/api/v1/customers` | 논리 삭제 (body `ids[]`, 다건) |
| DELETE | `/api/v1/customers/:id` | 논리 삭제 (단건, 목표·미구현 시 `ids` 1건으로 상단 API 사용) |
| GET | `/api/v1/company/customer-fields` | 고객 필드 정의 목록 |
| PUT | `/api/v1/company/customer-fields` | 필드 정의 일괄 저장 (회사 관리자) |
| GET | `/api/v1/company/list-columns` | §3.1.1 — 전체 필드 + 목록 사용 여부·순서 |
| PUT | `/api/v1/company/list-columns` | §3.1.1 — 목록 노출 컬럼 저장 (고정 필드 제외) |

### 3.1.1 고객 목록 컬럼 설정

`GET` / `PUT` 성공 시 `data`:

- `maxListColumns`: `CompanyPolicy.maxListColumns`. `CompanyListColumn`에 저장되는 **선택 컬럼** 최대 개수. 그리드 **식별자 고정 열**(`CompanyPolicy.customerIdentifierField`)은 이 상한·카운트에 포함하지 않음. 기본 **10**. 회사 관리자는 조회만 하며, 변경은 **시스템 관리자** (`PATCH /api/v1/admin/companies/:companyId/policy`).
- `selectedListColumnCount`: 현재 목록에 노출 중인 **선택 컬럼** 개수 (`PUT` body `fieldKeys.length`와 동일). `isFixed === true`인 식별자 열은 포함하지 않음. UI 상한 표시는 `selectedListColumnCount / maxListColumns`를 사용한다.
- `fields[]`: `CompanyCustomerField` 전체. `listSortOrder`가 `null`이면 목록 미사용. `customerIdentifierField`는 DB에 없어도 `listSortOrder: 0`, `isFixed: true`. **선택 컬럼**은 `CompanyListColumn.sortOrder + 1`. 사용 중 필드가 앞에 정렬됨.
- `fields[].isFixed`: `customerIdentifierField`이면 `true` — 컬럼 설정에서 해제·`PUT` 본문 포함 불가.

그리드 렌더는 `GET /api/v1/customers`의 `columns[]`·`rows`와 동일한 필드·순서를 따른다 (§3.2). 식별자 열은 `columns[].fixed === true`.

`PUT` body: `{ "fieldKeys": ["name", "…"] }` — 배열 순서가 선택 컬럼 순서. 시스템 예약 `fieldKey`(예: `id`)·미정의 `fieldKey`·중복 불가. `fieldKeys.length`는 `maxListColumns` 이하여야 함. 빈 배열이면 선택 컬럼 없음(식별자 열만 표시).

`PUT`은 **회사 관리자**(`CompanyUser.role === COMPANY_ADMIN`)만 허용. `GET`은 소속 사용자 전원(MEMBER 포함).

### 3.2 고객 목록 응답 (표시값)

`GET /api/v1/customers` 성공 시 `data` 예시:

```json
{
  "columns": [
    {
      "fieldKey": "name",
      "label": "고객명",
      "dataType": "TEXT"
    },
    {
      "fieldKey": "grade",
      "label": "등급",
      "dataType": "ENUM"
    }
  ],
  "rows": [
    {
      "id": "cuid",
      "name": "김OO",
      "grade": "VIP"
    }
  ]
}
```

- `columns`: `CompanyListColumn` 순서 + `CompanyCustomerField` 메타. `fieldKey`는 DataGrid `dataField`와 동일.
- `rows[]`: `id` + `columns`에 등장하는 각 `fieldKey`를 **최상위 프로퍼티**로 둔 객체. 값은 UI 표시 문자열(ENUM은 `options`의 `label`, 빈 값은 `—`).
- 저장·수정 API는 **raw** 값을 사용한다. 상세·편집 응답에서 raw/display를 구분할 수 있다 ([database-schema.md](./database-schema.md) §3.3).

### 공통 파일 저장소

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/v1/files/upload` | multipart `file` → `server/storage/uploads` (파일명: `{userId}_{원본베이스}_{YYYYMMDDHHmmss}{확장자}`) |
| GET | `/api/v1/files/download` | 쿼리 `fileName`·`downloadAs`·`deleteAfter`로 `storage/downloads` 파일 스트리밍 |

세션 필수. 가져오기 작업 API는 업로드 API로 받은 `storedFileName`을 참조할 수 있다.

### 가져오기

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/v1/customers/import/jobs` | `storedFileName` 참조·파싱·작업 생성 |
| GET | `/api/v1/customers/import/jobs/:jobId` | 작업 상태 |
| GET | `/api/v1/customers/import/jobs/:jobId/columns` | 스테이징 파일 컬럼(헤더) 목록 |
| POST | `/api/v1/customers/import/jobs/:jobId/mapping` | 컬럼 매핑 저장 |
| GET | `/api/v1/customers/import/jobs/:jobId/preview/summary` | 검증 건수 요약 (저장 없음) |
| GET | `/api/v1/customers/import/jobs/:jobId/preview/rows` | 검증 행 페이지 (저장 없음) |
| POST | `/api/v1/customers/import/jobs/:jobId/validation-errors/export` | 완료 후 검증 오류 CSV 생성 |
| POST | `/api/v1/customers/import/jobs/:jobId/execute` | 실행 |
| GET | `/api/v1/customers/import/jobs/:jobId/rows` | 행별 결과 |

## 4. 세그먼트 `API-SEG`

권한: `MEMBER` (해당 회사).

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/segments` | 목록 (`conditionSummary`, `lastEvaluatedMemberCount`, `lastEvaluatedAt` 포함) |
| POST | `/api/v1/segments` | 생성 (`conditionDefinition`만 저장; 선택적으로 평가 캐시 갱신) |
| POST | `/api/v1/segments/preview` | 조건 평가 미리보기 (저장 없음, 응답에 `memberCount`·고객 페이지) |
| GET | `/api/v1/segments/:id` | 상세 |
| PATCH | `/api/v1/segments/:id` | 메타·조건 수정; 조건 변경 시 재평가는 별도 preview 또는 `?evaluate=true` |
| DELETE | `/api/v1/segments/:id` | 삭제 (연결 `CustomerGroup`·캠페인 정책 적용) |
| POST | `/api/v1/segments/:id/evaluate` | 조건 재평가 후 `lastEvaluatedMemberCount`·`lastEvaluatedAt` 캐시 갱신 |

목록 응답 예시 필드: `name`, `description`, `conditionSummary`, `lastEvaluatedMemberCount`, `lastEvaluatedAt`, `createdAt`, `updatedAt`.

고객 **목록 고정**은 세그먼트 API가 아니라 캠페인 생성 시 `CustomerGroup` 생성으로 수행한다 ([database-schema.md](./database-schema.md) §3.2).

## 5. 캠페인 `API-CAM`

권한: `MEMBER`.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/campaigns` | 목록 |
| POST | `/api/v1/campaigns` | 생성 `DRAFT` |
| GET | `/api/v1/campaigns/:id` | 상세 |
| PATCH | `/api/v1/campaigns/:id` | 수정 (승인·상태 규칙 적용) |
| DELETE | `/api/v1/campaigns/:id` | 삭제 (실행 이력 시 거부) |
| POST | `/api/v1/campaigns/:id/execute` | 실행 요청 (가드·승인·Mock) |
| POST | `/api/v1/campaigns/:id/pause` | 일시 중지 |
| POST | `/api/v1/campaigns/:id/resume` | 재개 |
| POST | `/api/v1/campaigns/:id/cancel` | 취소 |
| POST | `/api/v1/campaigns/:id/duplicate` | 복제 |
| GET | `/api/v1/campaigns/:id/results` | 성과 집계 |
| GET | `/api/v1/campaigns/:id/events` | 이벤트 목록 |

`API-CAM-EXEC` (`execute`): [campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md) §6 가드 적용 후 `CampaignAudience` + Mock 이벤트.

## 6. 승인 `API-APR`

| 메서드 | 경로 | 권한 | 설명 |
|--------|------|------|------|
| GET | `/api/v1/approvals/pending` | `canApproveCampaign` | 대기 목록 |
| GET | `/api/v1/approvals/pending/count` | `canApproveCampaign` | 배지용 건수 |
| GET | `/api/v1/approvals/:id` | `canApproveCampaign` | 상세 |
| POST | `/api/v1/approvals/:id/approve` | `canApproveCampaign` | 승인 |
| POST | `/api/v1/approvals/:id/reject` | `canApproveCampaign` | 반려 body: `{ "reason": "" }` |
| POST | `/api/v1/campaigns/:id/approval/request` | 작성자 | 승인 요청 |
| POST | `/api/v1/campaigns/:id/approval/cancel` | 요청자 | 요청 취소 |

## 7. 대시보드 `API-DSH`

| 메서드 | 경로 | 권한 | 설명 |
|--------|------|------|------|
| GET | `/api/v1/dashboard/insight` | `MEMBER` | 인사이트 집계 |
| GET | `/api/v1/dashboard/operations` | `COMPANY_ADMIN` | 운영 집계 |

쿼리: `from`, `to`, `channel` 등 (화면과 동기).

## 8. 계정·회사 정책 `API-ACC`

| 메서드 | 경로 | 권한 | 설명 |
|--------|------|------|------|
| GET | `/api/v1/company/users` | `COMPANY_ADMIN` | 계정 목록 |
| POST | `/api/v1/company/users` | `COMPANY_ADMIN` | 계정 초대/생성 |
| GET | `/api/v1/company/users/:id` | `COMPANY_ADMIN` | 상세 |
| PATCH | `/api/v1/company/users/:id` | `COMPANY_ADMIN` | 역할·권한 |
| GET | `/api/v1/company/policy` | `COMPANY_ADMIN` | 회사 정책 (`maxListColumns` 포함, 읽기 전용) |
| PATCH | `/api/v1/company/policy` | `COMPANY_ADMIN` | 승인 on/off, 식별 필드, import 정책 (`maxListColumns` **제외**) |

## 9. 시스템 관리 `API-SYS`

권한: `SYSTEM_ADMIN`.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/admin/companies` | 회사 목록 |
| POST | `/api/v1/admin/companies` | 회사 생성 |
| GET/PATCH | `/api/v1/admin/companies/:id` | 상세·수정 |
| PATCH | `/api/v1/admin/companies/:companyId/policy` | 회사 정책 중 `maxListColumns` 설정 |
| GET | `/api/v1/admin/companies/:id/users` | 소속 계정 |
| POST | `/api/v1/admin/impersonation/start` | 대리 접속 시작 |
| POST | `/api/v1/admin/impersonation/end` | 종료 |
| GET/PATCH | `/api/v1/admin/policies/:key` | 서비스 정책 |

## 10. 감사 `API-AUD`

| 메서드 | 경로 | 권한 | 설명 |
|--------|------|------|------|
| GET | `/api/v1/audit-logs` | `COMPANY_ADMIN` 또는 `SYSTEM_ADMIN` | 필터 조회 |

## 11. 서버 폴더 매핑 (목표)

```
server/src/
  index.ts
  routes/v1/*.ts
  controllers/
  services/
  repositories/
  middlewares/auth.ts, tenant.ts, requireRole.ts
  lib/prisma.ts
```

Express 라우터는 `/api/v1`에 마운트한다.