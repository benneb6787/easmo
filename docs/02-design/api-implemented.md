# 구현된 API 목록

- 문서 ID: `DOC-06-IMPL`
- 버전: 0.1
- 베이스 경로: `/api/v1` (호스트·포트는 `server` 실행 환경)
- 관련: [api-spec.md](./api-spec.md) (목표 명세), [api-error-codes.md](./api-error-codes.md), web 클라이언트 [web-api-client.md](../04-development/web-api-client.md)

> **이 문서는 실제 `server` 코드와 동기화한다.** 엔드포인트를 추가·변경하면 본 파일에 **같은 PR(작업)** 에서 해당 섹션을 갱신한다. 절차: `.cursor/skills/easmo-api-addition/SKILL.md`.

## 인덱스

| 상태 | 메서드 | 경로 | 설명 |
|------|--------|------|------|
| ✅ | POST | `/api/v1/auth/login` | 이메일·비밀번호 로그인 (세션 쿠키 발급) |
| ✅ | POST | `/api/v1/auth/logout` | 세션 쿠키 만료 |
| ✅ | GET | `/api/v1/auth/me` | 내 정보·역할·권한·활성 회사 |
| ✅ | PATCH | `/api/v1/auth/password` | 비밀번호 변경 (세션 필수) |
| ✅ | GET | `/api/v1/customers` | 회사별 고객 목록 (컬럼·표시값·페이지) |
| ✅ | GET | `/api/v1/customers/:id` | 고객 상세 (flat raw, 값 있는 fieldKey만) |
| ✅ | POST | `/api/v1/customers` | 고객 등록 (fieldKey별 raw, `COMPANY_ADMIN`) |
| ✅ | PATCH | `/api/v1/customers/:id` | 고객 수정 (속성 삭제·동의 변경 반영, `COMPANY_ADMIN`) |
| ✅ | DELETE | `/api/v1/customers` | 고객 다건 논리 삭제 (body `ids[]`, `COMPANY_ADMIN`) |
| ✅ | GET | `/api/v1/company/list-columns` | 목록용 전체 필드 + 사용 중 컬럼 순서 |
| ✅ | PUT | `/api/v1/company/list-columns` | 목록 헤더 노출 컬럼 저장 |
| ✅ | PATCH | `/api/v1/admin/companies/:companyId/policy` | 회사별 목록 컬럼 상한(`maxListColumns`) 설정 |
| ✅ | POST | `/api/v1/files/upload` | multipart 파일 → `storage/uploads` 저장 |
| ✅ | GET | `/api/v1/files/download` | `storage/downloads` 정적 템플릿 다운로드 |
| ✅ | POST | `/api/v1/customers/import/jobs` | 업로드 파일 파싱·가져오기 작업 생성 |
| ✅ | GET | `/api/v1/customers/import/jobs/:jobId` | 가져오기 작업 상태 |
| ✅ | GET | `/api/v1/customers/import/jobs/:jobId/columns` | 파일 헤더 컬럼 목록 |
| ✅ | POST | `/api/v1/customers/import/jobs/:jobId/mapping` | fieldKey 컬럼 매핑 저장 |
| ✅ | GET | `/api/v1/customers/import/jobs/:jobId/preview/summary` | 검증 건수 요약 (summary 미갱신) |
| ✅ | GET | `/api/v1/customers/import/jobs/:jobId/preview/rows` | 검증 행 페이지 (columns·rows·meta) |
| ✅ | POST | `/api/v1/customers/import/jobs/:jobId/validation-errors/export` | 완료 작업 검증 오류 CSV·`errorReportFileName` |
| ✅ | POST | `/api/v1/customers/import/jobs/:jobId/execute` | 고객 반영 |
| ✅ | GET | `/api/v1/customers/import/jobs/:jobId/rows` | 실행 후 행별 결과 |

---

## POST `/api/v1/auth/login`

이메일·비밀번호로 인증 후 **HttpOnly** 세션 쿠키(`easmo_session`)에 **난수 토큰**을 설정하고, PostgreSQL `Session` 테이블에 `SHA-256(token)`·`userId`·`companyId`·`companyUserId`·`expiresAt`을 저장한다. 활성 회사는 복수 소속 시 **가장 먼저 생성된** `CompanyUser` 1건. 본문은 성공 여부와 쿠키 메타만 반환(프로필은 `GET /auth/me`).

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/auth.routes.ts` |
| Controller | `server/src/controllers/auth.controller.ts` → `postLogin` |
| Service | `server/src/services/auth-login.service.ts`, `server/src/services/auth-session.service.ts` |
| Repository | `server/src/repositories/user-auth.repository.ts`, `server/src/repositories/session.repository.ts` |
| 세션·쿠키 | `server/src/lib/session-token.ts`, `server/src/lib/session-token-hash.ts`, `server/src/lib/password.ts` |
| Web 클라이언트 | `web/lib/api/auth.ts` → `postLogin` |

### 요청

#### Body (JSON)

| 필드 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `email` | **예**\* | string | 로그인 이메일. 소문자로 정규화(trim + toLowerCase). |
| `password` | **예** | string | 비밀번호 |
| `remember` | 아니오 | boolean | `true`이면 쿠키 Max-Age **30일**, 아니면 **24시간** |

\* UI 호환: `email` 대신 `userid` 필드도 수신 가능(동일 의미).

#### 환경 변수 (server)

| 이름 | 설명 |
|------|------|
| `CORS_ORIGIN` | 자격 증명 포함 CORS 허용 Origin (기본 `http://localhost:3000`). |

#### 예시

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "demo.admin@easmo.kr",
  "password": "Demo1234!",
  "remember": false
}
```

목업 시드 계정: `server/prisma/mock-crm-company.seed.ts` — `demo.admin@easmo.kr` · `demo.member@easmo.kr` · `demo.admin@partner.kr` · `demo.member@partner.kr` / `userPasswordPlain` (`Demo1234!`).

### 성공 응답

- HTTP `200`
- `Set-Cookie: easmo_session=…; HttpOnly; Path=/; SameSite=Lax; Max-Age=…`
- 본문 `data`:

```json
{
  "data": {
    "ok": true,
    "session": {
      "cookieName": "easmo_session",
      "maxAgeSec": 86400
    }
  }
}
```

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 400 | `40000009` | 로그인 요청 본문 형식이 올바르지 않습니다. | body·필수 필드 오류 |
| 401 | `41000001` | 이메일 또는 비밀번호가 올바르지 않습니다. | 사용자 없음·비밀번호 불일치 |
| 401 | `41000002` | 소속된 회사가 없어 로그인할 수 없습니다. | `CompanyUser` 0건 |
| 500 | `50000006` | 로그인 처리에 실패했습니다. | DB 등 기타 서버 오류 |

### 비밀번호 검증 (현재)

- 신규·변경·시드: `server/src/lib/password.ts`에서 **bcrypt** (`cost` 12)로 `passwordHash` 저장.
- 검증: bcrypt 해시면 `bcrypt.compare`, 레거시 `$mock$seed-only$` 접두사 해시는 접미사 평문 일치만 허용(기존 DB 호환). 시드 재실행 시 목업 계정은 bcrypt로 갱신됨.

### Web 호출

`fetch` 시 `credentials: "include"` 필수 (`web/lib/api/auth.ts` 참고).

---

## POST `/api/v1/auth/logout`

세션 쿠키 `easmo_session`을 만료하고, 전달된 토큰에 해당하는 `Session` 행을 삭제한다. 쿠키가 없어도 **200** (멱등).

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/auth.routes.ts` |
| Controller | `server/src/controllers/auth.controller.ts` → `postLogout` |
| Service | `server/src/services/auth-session.service.ts` → `revokeSessionByRawToken` |
| Web 클라이언트 | `web/lib/api/auth.ts` → `postLogout` |

### 요청

본문 없음. 기존 `Cookie: easmo_session=…` 선택.

### 성공 응답

- HTTP `200`
- `Set-Cookie`로 쿠키 삭제
- `data`: `{ "ok": true }`

```json
{
  "data": {
    "ok": true
  }
}
```

### 오류 응답

없음 (항상 성공 처리).

---

## GET `/api/v1/auth/me`

세션 쿠키 기준으로 사용자·활성 회사(세션에 묶인 `companyUserId`)·역할·권한을 반환한다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/auth.routes.ts` (`sessionContext` 적용) |
| Controller | `server/src/controllers/auth.controller.ts` → `getMe` |
| Service | `server/src/services/auth-me.service.ts` |
| Repository | `server/src/repositories/user-auth.repository.ts` |
| Web 클라이언트 | `web/lib/api/auth.ts` → `getAuthMe` |

### 요청

- `Cookie: easmo_session=…` **필수** (미들웨어 `sessionContext`)

### 성공 응답

- HTTP `200`
- `data` — `AppSession`과 동일 개념 (`workspace` = 회사)

```json
{
  "data": {
    "user": {
      "id": "mock_user_demo_admin",
      "name": "김데모",
      "email": "demo.admin@easmo.kr"
    },
    "workspace": {
      "id": "mock_co_easmo_demo",
      "name": "데모 마케팅 주식회사"
    },
    "membership": {
      "id": "mock_cu_demo_admin",
      "userId": "mock_user_demo_admin",
      "workspaceId": "mock_co_easmo_demo",
      "role": "COMPANY_ADMIN"
    },
    "permissions": {
      "canApproveCampaign": true
    }
  }
}
```

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | DB `Session` 없음·만료·소속 불일치 |
| 500 | `50000007` | 내 정보 조회에 실패했습니다. | DB 등 기타 오류 |

---

## PATCH `/api/v1/auth/password`

로그인 세션(`userId`) 기준으로 비밀번호를 변경한다. 성공 시 해당 사용자의 **모든 `Session` 행을 삭제**한다(재로그인 필요). **새 비밀번호**는 UI(`NewPasswordField`)와 동일 규칙(8자 이상·영문·숫자·특수문자 **4가지 모두**)을 만족해야 하며, **확인** 필드와 일치해야 한다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/auth.routes.ts` (`sessionContext` 적용) |
| Controller | `server/src/controllers/auth.controller.ts` → `patchPassword` |
| Service | `server/src/services/auth-change-password.service.ts`, `auth-session.service.ts` (`revokeAllSessionsForUser`) |
| Repository | `server/src/repositories/user-auth.repository.ts` |
| 비밀번호 | `server/src/lib/password.ts` |
| 비밀번호 정책 상수 (web) | `web/lib/password-policy.ts` — `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH`, `SPECIAL_CHAR_PATTERN` |

### 요청

#### Body (JSON)

| 필드 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `currentPassword` | **예** | string | 현재 비밀번호 (1~64자) |
| `newPassword` | **예** | string | 새 비밀번호 (1~64자, 정책 4종 충족) |
| `confirmPassword` | **예** | string | 새 비밀번호 확인 (`newPassword`와 동일) |

- `Cookie: easmo_session=…` **필수**

#### 예시

```http
PATCH /api/v1/auth/password
Content-Type: application/json
Cookie: easmo_session=…

{
  "currentPassword": "Demo1234!",
  "newPassword": "NewPass9!",
  "confirmPassword": "NewPass9!"
}
```

### 성공 응답

- HTTP `200`
- `data`: `{ "ok": true }`

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 400 | `40000010` | 비밀번호 변경 요청 본문 형식이 올바르지 않습니다. | body·필수 필드·길이(64 초과) |
| 400 | `40000011` | 새 비밀번호와 확인 비밀번호가 일치하지 않습니다. | `confirmPassword` 불일치 |
| 400 | `40000012` | 새 비밀번호는 8자 이상, 영문·숫자·특수문자를 모두 포함해야 합니다. | 강도 4종 중 하나라도 미충족 |
| 400 | `40000013` | 새 비밀번호는 현재 비밀번호와 달라야 합니다. | 현재와 동일 |
| 401 | `41000003` | 로그인이 필요합니다. | 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조, 사용자 없음 |
| 401 | `41000005` | 현재 비밀번호가 올바르지 않습니다. | 현재 비밀번호 불일치 |
| 500 | `50000008` | 비밀번호 변경에 실패했습니다. | DB 등 기타 오류 |

### Web 호출 (참고)

`fetch` 시 `credentials: "include"`, `PATCH`, JSON body. 클라이언트는 제출 전 UI에서 4종 강도·확인 일치를 막고, 서버 오류 코드로도 동일 케이스를 처리한다.

---

## 테넌트·세션 (공통)

- `GET/PUT` 고객·회사 설정 API는 쿼리 `companyId`를 받지 않는다. **`sessionContext`** 가 쿠키에서 복원한 `companyId`만 사용한다.
- 클라이언트가 보낸 `companyId` 쿼리는 **무시**한다 (api-spec §1.2).

---

## GET `/api/v1/customers`

회사에 속한 고객 목록. `CompanyListColumn`·`CompanyCustomerField` 기준으로 `columns` + DataGrid용 **flat `rows`** 반환.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/customers.routes.ts` |
| Controller | `server/src/controllers/customer.controller.ts` → `listCustomers` |
| Service | `server/src/services/customer-list.service.ts` |
| Repository | `server/src/repositories/customer.repository.ts` |
| 미들웨어 | `server/src/middleware/session-context.ts` (`sessionContext`) |
| Web API 클라이언트 | `web/lib/api/customer.ts` → `getCustomers` (`ApiResult<CustomersListResult>`, 쿼리 `CustomerListQuery`는 `web/types/Customer.ts`) |
| Web map·UI | `web/lib/map/customers-list.ts` → `mapCustomerList` → `CustomersList`. RSC·`web/app/api/customers/route.ts`에서 map 후 클라이언트 `fetch`는 앱 모델 ([web-api-client.md](../04-development/web-api-client.md)) |

### 요청

#### Query parameters

| 이름 | 필수 | 타입 | 기본값 | 설명 |
|------|------|------|--------|------|
| `pageIndex` | 아니오 | number (정수) | `1` | 1부터 시작하는 페이지 |
| `pageSize` | 아니오 | number (정수) | `20` | 페이지당 행 수 (최소 1, 최대 100) |
| `search` | 아니오 | string | — | `externalId` 부분 일치; 목록 선택 컬럼에 `name`이 있으면 `name`도 부분 일치 (대소문자 무시) |
| `status` | 아니오 | enum | `ACTIVE` | `ACTIVE` \| `DELETED`. `ALL`이면 상태 필터 없음 |
| `sortField` | 아니오 | string | — | 응답 `columns[].fieldKey` 중 하나. 생략 시 `createdAt` 내림차순, 동률 시 `id` 오름차순 (2차 정렬) |
| `sortOrder` | 아니오 | enum | `asc` (`sortField` 있을 때) | `asc` \| `desc`. `sortField`만 있으면 `asc` |
| `filter` | 아니오 | string (반복) | — | `fieldKey:code1,code2` 형식. **ENUM** 컬럼만. 여러 `filter`는 **AND**. 동일 `fieldKey` 중복 시 400 |

#### 예시

```http
GET /api/v1/customers?pageIndex=1&pageSize=20&search=EASM&sortField=name&sortOrder=asc&filter=customerGrade:GOLD,PLATINUM
Cookie: easmo_session=…
```

### 성공 응답

- HTTP `200`
- 본문: [api-spec.md §3.1](./api-spec.md)과 동일 구조 (`data.columns`, flat `data.rows`)

```json
{
  "data": {
    "columns": [
      { "fieldKey": "id", "label": "ID", "dataType": "TEXT" },
      { "fieldKey": "name", "label": "고객명", "dataType": "TEXT" },
      { "fieldKey": "email", "label": "이메일", "dataType": "TEXT" },
      { "fieldKey": "newCustomerVisit", "label": "신규고객여부", "dataType": "ENUM" },
      { "fieldKey": "customerGrade", "label": "고객 등급", "dataType": "ENUM" },
      { "fieldKey": "region", "label": "지역", "dataType": "ENUM" }
    ],
    "rows": [
      {
        "id": "560299192940260",
        "name": "고객 1",
        "email": "customer1@demo.easmo.kr",
        "newCustomerVisit": "신규",
        "customerGrade": "골드",
        "region": "경기도"
      }
    ]
  },
  "meta": {
    "pageIndex": 1,
    "pageSize": 20,
    "total": 1000,
    "hasNextPage": true
  }
}
```

> **명세 차이**: [api-spec §1.4](./api-spec.md) 목표는 `page`/`pageSize`·`meta.page` 표기. **현재 구현**은 `pageIndex`·`meta.pageIndex`, 검색 쿼리명은 `search`이다. web 연동 시 구현 문서 기준으로 호출한다.

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 400 | `40000002` | 회사 컨텍스트가 없습니다. | 컨트롤러 방어 (이중 확인) |
| 400 | `40000014` | 고객 목록 정렬 파라미터가 올바르지 않습니다. | 목록에 없는 `sortField`, `sortOrder`만 지정 등 |
| 400 | `40000015` | 고객 목록 필터 파라미터가 올바르지 않습니다. | 형식 오류, 비 ENUM 필드, 알 수 없는 code 등 |
| 400 | `40000016` | 동일 fieldKey에 대한 filter가 중복되었습니다. | 동일 `filter` fieldKey 반복 |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | 세션 `companyId`에 회사 없음 |
| 500 | `50000002` | 고객 목록 조회에 실패했습니다. | 기타 서버 오류 |

상세: [api-error-codes.md](./api-error-codes.md)

### 인증·권한 (현재)

- 테넌트: 세션 쿠키 `easmo_session` (`sessionContext`). 쿼리 `companyId` **미사용**.
- 목표 권한: `MEMBER` \| `COMPANY_ADMIN` ([api-spec §3](./api-spec.md)) — 역할 검증 미구현.

- `columns` 첫 항목은 시스템 컬럼 **`id`** (고객 PK). `rows[].id`와 DataGrid `dataField: "id"`로 매핑.
- 화면 **총 고객 수**는 `meta.total` (검색·필터·`status` 조건 반영). 무한 스크롤은 `meta.hasNextPage`. Web BFF `/api/customers` → `data.totalCount` + `data.hasNextPage`.

---

## GET `/api/v1/customers/:id`

회사에 정의된 `CompanyCustomerField` 기준으로 고객 **저장값(raw)** 을 flat 객체로 반환한다. 회사에 정의된 필드 중 **값이 있는** `fieldKey`만 포함하며, ENUM·동의(`CONSENT`)는 **code** 문자열(`OPT_IN` 등)이다. 논리 삭제(`deletedAt` 설정) 고객은 404.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/customers.routes.ts` |
| Controller | `server/src/controllers/customer.controller.ts` → `getCustomer` |
| Service | `server/src/services/customer-detail.service.ts` |
| Repository | `server/src/repositories/customer.repository.ts` → `findCustomerByIdForCompany` |
| 미들웨어 | `server/src/middleware/session-context.ts` (`sessionContext`) |
| Web API 클라이언트 | `web/lib/api/customer.ts` → `getCustomer` |

### 요청

#### Path parameters

| 이름 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `id` | **예** | string | 고객 PK (`Customer.id`) |

#### 예시

```http
GET /api/v1/customers/560299192940260
Cookie: easmo_session=…
```

### 성공 응답

- HTTP `200`
- 본문: `{ "data": { "id", …fieldKey } }` — 값이 없는 필드는 키 생략

```json
{
  "data": {
    "id": "560299192940260",
    "companyCustomerId": "EASM-000001",
    "name": "김OO",
    "customerGrade": "GOLD",
    "region": "SEOUL"
  }
}
```

> **명세 차이**: [api-spec §3](./api-spec.md) 목표는 필드별 `raw`·`display` 분리·동의 이력 등. **현재 구현**은 편집 폼 연동용 **flat raw**만 반환한다.

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 400 | `40000002` | 회사 컨텍스트가 없습니다. | 컨트롤러 방어 |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | 세션 `companyId`에 회사 없음 |
| 404 | `44000002` | 고객을 찾을 수 없습니다. | 무효 `id`, 타 회사, 논리 삭제 |
| 500 | `50000009` | 고객 상세 조회에 실패했습니다. | 기타 서버 오류 |

### 인증·권한 (현재)

- 테넌트: 세션 `companyId` only (`sessionContext`).
- 목표 권한: `MEMBER` \| `COMPANY_ADMIN` — 역할 검증 미구현.

---

## POST `/api/v1/customers`

회사 `CompanyCustomerField` 정의에 따라 **flat raw** 본문으로 고객을 생성한다. `Customer.id`는 서버가 **15자리 숫자** PK로 발급한다. 성공 시 `GET /customers/:id`와 동일한 shape의 `data`를 반환한다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/customers.routes.ts` |
| Controller | `server/src/controllers/customer.controller.ts` → `createCustomer` |
| Service | `server/src/services/customer-mutation.service.ts` → `createCompanyCustomer` |
| 필드 검증 | `server/src/services/customer-field-write.ts` |
| Repository | `server/src/repositories/customer.repository.ts` → `createCustomerWithRelations` |
| 미들웨어 | `sessionContext`, `requireCompanyAdmin` |
| Web API 클라이언트 | `web/lib/api/customer.ts` → `createCustomer` |

### 요청

#### Body (JSON)

| 규칙 | 설명 |
|------|------|
| 형식 | `{ [fieldKey: string]: string \| null }` — 키는 회사 필드 정의에 있는 `fieldKey`만 |
| `id` | 본문에 넣지 않음 (시스템 발급) |
| 필수 | `name`(CORE), `CompanyPolicy.customerIdentifierField`에 해당하는 필드 (비어 있으면 안 됨) |
| ATTRIBUTE | 값이 없으면 키 생략 가능. `null`·`""`·`"%"`(ENUM 미선택)는 저장하지 않음 |
| CONSENT | `OPT_IN` \| `OPT_OUT` code. 키 생략 시 동의 행을 만들지 않음 |
| ENUM | options의 `code`만 허용. UI 미선택 sentinel `"%"`는 빈 값 |

#### 예시

```json
{
  "name": "김서연",
  "companyCustomerId": "EASM-NEW-001",
  "email": "new@demo.easmo.kr",
  "customerGrade": "GOLD",
  "region": "SEOUL"
}
```

### 성공 응답

- HTTP `201`
- 본문: `{ "data": { "id", …fieldKey } }` (상세 조회와 동일)

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 없음 |
| 403 | `43000001` | 회사 관리자만… | `MEMBER` 등 |
| 400 | `40000017` | 고객 요청 본문… | JSON·타입 오류 |
| 400 | `40000018` | 정의되지 않은 고객 fieldKey | 미정의 키 |
| 400 | `40000019` | 고객 필드 값… | 형식·ENUM code 오류 |
| 400 | `40000020` | 필수 고객 필드… | `name`·식별 필드 누락 |
| 400 | `40000021` | 고객 본문에 포함할 수 없는… | `id` 등 |
| 409 | `49000001` | 이미 사용 중인 고객 식별값 | `externalId` 중복 |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | |
| 500 | `50000010` | 고객 등록에 실패했습니다. | |

### 인증·권한

- **`COMPANY_ADMIN` 필수** (`requireCompanyAdmin`).

---

## PATCH `/api/v1/customers/:id`

본문에 포함된 `fieldKey`만 갱신한다. **추가 속성(ATTRIBUTE)** 은 폼과 같이 본문에서 빠진 키는 DB에서 **삭제**한다(선택 해제). 값이 `null`·`""`·`"%"`이면 해당 ATTRIBUTE도 삭제. **CONSENT**는 본문에 있는 채널만 갱신하며, 상태가 바뀐 경우에만 `agreedAt`/`revokedAt`·`source: api`를 기록한다. 식별값은 `CompanyPolicy.customerIdentifierField` 기준으로 `Customer.externalId`에 반영하며 변경 시 회사 내 유일성을 검사한다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/customers.routes.ts` |
| Controller | `customer.controller.ts` → `patchCustomer` |
| Service | `customer-mutation.service.ts` → `patchCompanyCustomer` |
| 필드 검증 | `customer-field-write.ts` |
| Repository | `customer.repository.ts` → `updateCustomerWithRelations` |
| Web API 클라이언트 | `web/lib/api/customer.ts` → `patchCustomer` |

### 요청

#### Path

| 이름 | 필수 | 설명 |
|------|------|------|
| `id` | 예 | 고객 PK |

#### Body

POST와 동일 규칙. **부분 수정** 가능(CORE·ATTRIBUTE·CONSENT 각각 본문에 있는 키만 적용). ATTRIBUTE는 기존에 저장돼 있던 키가 본문에 없으면 삭제.

#### 예시

```http
PATCH /api/v1/customers/560299192940260
Content-Type: application/json

{
  "name": "김서연",
  "companyCustomerId": "EASM-000001",
  "region": "BUSAN"
}
```

(`region`만 두었을 때도 `name`·식별 필드는 본문에 넣어야 하지 않음 — 부분 PATCH 시 식별자는 기존 값 유지.)

### 성공 응답

- HTTP `200`
- 본문: `{ "data": { … } }` (갱신 후 상세)

### 오류 응답

POST와 동일 + `404` `44000002` (없음·논리 삭제), `500` `50000011`.

### 인증·권한

- **`COMPANY_ADMIN` 필수**.

---

## DELETE `/api/v1/customers`

본문 `ids`로 **여러 고객을 한 번에 논리 삭제**한다. `deletedAt` 설정 및 `status: DELETED`. 이미 삭제됐거나 없는 id·타 회사 id는 삭제하지 않고 `skippedIds`에 포함한다.

> **명세 차이**: [api-spec §3](./api-spec.md) 목표는 `DELETE /customers/:id` 단건. **현재 구현**은 컬렉션 `DELETE /customers` + JSON `ids` 배열(최대 **100**건, 중복 id는 1회만 처리).

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/customers.routes.ts` |
| Controller | `customer.controller.ts` → `deleteCustomers` |
| Service | `server/src/services/customer-delete.service.ts` |
| Repository | `customer.repository.ts` → `softDeleteCustomersForCompany` |
| Web API 클라이언트 | `web/lib/api/customer.ts` → `deleteCustomers` |

### 요청

#### Body (JSON)

| 이름 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `ids` | **예** | `string[]` | 삭제할 고객 PK 목록. 공백·중복 제거 후 1건 이상, 최대 100 |

#### 예시

```http
DELETE /api/v1/customers
Content-Type: application/json
Cookie: easmo_session=…

{ "ids": ["560299192940260", "603090429305036"] }
```

### 성공 응답

- HTTP `200`

```json
{
  "data": {
    "deletedIds": ["560299192940260"],
    "skippedIds": ["603090429305036"]
  }
}
```

| 필드 | 의미 |
|------|------|
| `deletedIds` | 이번 요청으로 논리 삭제된 id (요청 순서 유지) |
| `skippedIds` | 미삭제 id (없음·이미 삭제·타 회사 등) |

### 오류 응답

| HTTP | code | 조건 |
|------|------|------|
| 401 | `41000003`·`41000004` | 세션 |
| 403 | `43000001` | 비관리자 |
| 400 | `40000022` | 본문 형식 오류 |
| 400 | `40000023` | 유효 id 0건 |
| 400 | `40000024` | 100건 초과 |
| 404 | `44000001` | 회사 없음 |
| 500 | `50000012` | 서버 오류 |

### 인증·권한

- **`COMPANY_ADMIN` 필수**.

---

## 신규 엔드포인트 추가 시 (템플릿)

아래 블록을 복사해 **인덱스 표에 행 추가** 후 상세 섹션을 채운다.

```markdown
## {METHOD} `{경로}`

{한 줄 설명}

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/....ts` |
| Controller | `server/src/controllers/....ts` |
| Service | `server/src/services/....ts` |
| Repository | `server/src/repositories/....ts` |

### 요청

#### Query parameters

| 이름 | 필수 | 타입 | 기본값 | 설명 |
|------|------|------|--------|------|
| … | … | … | … | … |

#### Path / Body

(해당 시 기술)

### 성공 응답

- HTTP `…`
- JSON 예시 또는 api-spec 절 링크

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| … | … | … | … |

### 인증·권한 (현재)

세션 쿠키 필수 (`sessionContext`).

---

## GET `/api/v1/company/list-columns`

회사에 정의된 **모든** `CompanyCustomerField`와, 목록(`CompanyListColumn`)에 올라간 필드의 `listSortOrder`를 함께 반환한다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/company.routes.ts` |
| Controller | `server/src/controllers/company.controller.ts` → `getListColumns` |
| Service | `server/src/services/company-list-column.service.ts` |
| Repository | `server/src/repositories/company-list-column.repository.ts` |
| Web API 클라이언트 | `web/lib/api/company.ts` → `getCompanyListColumns`, `updateCompanyListColumns` (응답 DTO 타입은 파일 내부; UI map·`types`는 후속) |
| 미들웨어 | `server/src/middleware/session-context.ts` |

### 요청

- `Cookie: easmo_session=…` **필수**

### 성공 응답

- HTTP `200`
- `data.maxListColumns`: 선택 컬럼 상한 (`CompanyPolicy`, 기본 10). 식별자 고정 열(`customerIdentifierField`)은 상한·`selectedListColumnCount`에 포함하지 않음.
- `data.selectedListColumnCount`: 현재 노출 중인 선택 컬럼 수 (`isFixed` 제외). 컬럼 설정 UI 카운트 `selectedListColumnCount / maxListColumns`.
- `data.fields[]`: `listSortOrder === null` → 미사용. 숫자면 목록 표시 순서(0부터). `isFixed === true`인 `customerIdentifierField`는 `CompanyListColumn`에 없어도 항상 `listSortOrder: 0`. 선택 컬럼은 DB `sortOrder + 1`. 사용 중 필드가 앞에 정렬됨.
- `data.fields[].isFixed`: `CompanyPolicy.customerIdentifierField`와 같으면 `true` — `PUT` 본문·컬럼 설정 UI에서 해제 불가.

```json
{
  "data": {
    "maxListColumns": 10,
    "selectedListColumnCount": 1,
    "fields": [
      {
        "fieldKey": "companyCustomerId",
        "label": "고객 ID",
        "dataType": "TEXT",
        "storageKind": "CORE",
        "segmentable": false,
        "listSortOrder": 0,
        "isFixed": true,
        "options": null
      },
      {
        "fieldKey": "name",
        "label": "고객명",
        "dataType": "TEXT",
        "storageKind": "CORE",
        "segmentable": true,
        "listSortOrder": 1,
        "isFixed": false,
        "options": null
      },
      {
        "fieldKey": "email",
        "label": "이메일",
        "dataType": "TEXT",
        "storageKind": "CORE",
        "segmentable": true,
        "listSortOrder": null,
        "isFixed": false,
        "options": null
      }
    ]
  }
}
```

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | 세션 회사 없음 |
| 500 | `50000003` | 목록 컬럼 조회에 실패했습니다. | 기타 서버 오류 |

---

## PUT `/api/v1/company/list-columns`

고객 목록 그리드의 **선택 컬럼**(`CompanyListColumn`)을 저장한다. `CompanyPolicy.customerIdentifierField`·시스템 예약 `fieldKey`(예: `id`)는 본문에 넣을 수 없다.

### Body

| 필드 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `fieldKeys` | **예** | string[] | 선택 컬럼 노출 순서대로 `fieldKey`. 빈 배열 허용(식별자 열만 표시). |

#### 예시

```http
PUT /api/v1/company/list-columns
Content-Type: application/json
Cookie: easmo_session=…

{
  "fieldKeys": ["name", "newCustomerVisit", "appInstalled", "acquisitionSource"]
}
```

### 성공 응답

- HTTP `200`
- `data`: `GET /company/list-columns`와 동일 shape (저장 후 스냅샷)

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 400 | `40000003` | 목록 컬럼 요청 본문 형식이 올바르지 않습니다. | body/`fieldKeys` 형식 오류 |
| 400 | `40000004` | 목록 컬럼에 고정 필드를 포함할 수 없습니다. | `id` 포함 |
| 400 | `40000005` | 정의되지 않은 fieldKey입니다. | `CompanyCustomerField`에 없음 |
| 400 | `40000006` | fieldKey가 중복되었습니다. | 중복 `fieldKey` |
| 400 | `40000007` | 목록 컬럼 개수가 허용 상한을 초과했습니다. | `fieldKeys.length > maxListColumns` |
| 403 | `43000001` | 회사 관리자만 이 작업을 수행할 수 있습니다. | `CompanyUser.role !== COMPANY_ADMIN` |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | 무효 `companyId` |
| 500 | `50000004` | 목록 컬럼 저장에 실패했습니다. | 기타 서버 오류 |

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/company.routes.ts` — `PUT`에 `requireCompanyAdmin` |
| 미들웨어 | `server/src/middleware/require-company-admin.ts` |
| Web | `web/lib/api/company.ts` → `updateCompanyListColumns` |

### 인증·권한 (현재)

- 세션 쿠키 필수 (`sessionContext`).
- **변경(`PUT`)**: 활성 회사 `CompanyUser.role === COMPANY_ADMIN`만 허용 (`requireCompanyAdmin`).
- **조회(`GET`)**: 로그인한 회사 소속 사용자(`MEMBER` 포함) 허용.

---

## PATCH `/api/v1/admin/companies/:companyId/policy`

회사별 **목록 선택 컬럼 상한**(`CompanyPolicy.maxListColumns`)을 설정한다. 식별자 고정 열(`customerIdentifierField`)은 상한에 포함하지 않는다.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/admin.routes.ts` |
| Controller | `server/src/controllers/admin.controller.ts` → `patchCompanyPolicy` |
| Service | `server/src/services/company-policy.service.ts` |

### Path parameters

| 이름 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `companyId` | **예** | string | 대상 회사 |

### Body

| 필드 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `maxListColumns` | **예** | integer | 1~50. 기본값(신규 회사)은 DB default **10**. |

#### 예시

```http
PATCH /api/v1/admin/companies/mock_co_easmo_demo/policy
Content-Type: application/json

{ "maxListColumns": 10 }
```

### 성공 응답

- HTTP `200`
- `data.maxListColumns`: 저장된 값

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 400 | `40000008` | 회사 정책 요청 본문 형식이 올바르지 않습니다. | body·범위(1~50) 오류 |
| 404 | `44000001` | 회사를 찾을 수 없습니다. | 무효 `companyId` |
| 500 | `50000005` | 회사 정책 저장에 실패했습니다. | 기타 서버 오류 |

### 인증·권한 (현재)

미구현. 목표 명세: `SYSTEM_ADMIN` only. `PATCH /api/v1/company/policy`에서는 `maxListColumns` 변경 불가.

---

## POST `/api/v1/files/upload`

클라이언트가 올린 파일을 **`server/storage/uploads`** 에 저장한다. 저장 파일명은 `{userId}_{원본 파일 베이스명}_{YYYYMMDDHHmmss}{확장자}` 로 고유화한다 (서버 로컬 시각).

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/files.routes.ts` |
| Controller | `server/src/controllers/file.controller.ts` → `postFileUpload` |
| 미들웨어 | `server/src/middleware/session-context.ts`, `server/src/middleware/upload-file.ts` (multer) |
| 유틸 | `server/src/lib/stored-file-name.ts`, `server/src/lib/storage-paths.ts` |
| Web 클라이언트 | `web/lib/api/files.ts` → `postFileUpload` |

### 요청

#### Body (multipart/form-data)

| 필드 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `file` | **예** | file | 단일 파일. 최대 **50MB**. |
| `originalFileName` | 아니오 | string | UI·저장 베이스명용 원본 파일명(UTF-8). 미지정 시 multipart `file` 파트의 filename 사용. Next Route Handler가 브라우저에서 받은 `File.name`을 그대로 넘길 때 사용. |

#### 예시

```http
POST /api/v1/files/upload
Content-Type: multipart/form-data; boundary=…
Cookie: easmo_session=…

(file 필드에 customers.xlsx)
```

### 성공 응답

- HTTP `200`
- `data.storedFileName`: 디스크에 저장된 파일명
- `data.originalFileName`: 클라이언트가 보낸 원본명

```json
{
  "data": {
    "storedFileName": "clxxx_customers_20261227132200.xlsx",
    "originalFileName": "customers.xlsx"
  }
}
```

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 400 | `40000025` | 업로드할 파일이 없습니다. | `file` 필드 누락 |
| 400 | `40000027` | 업로드 파일 크기가 허용 한도를 초과했습니다. | 50MB 초과 |
| 500 | `50000013` | 파일 업로드에 실패했습니다. | 기타 서버 오류 |

### 인증·권한 (현재)

- 세션 쿠키 필수 (`sessionContext`). 로그인한 사용자면 업로드 가능.

---

## GET `/api/v1/files/download`

**`server/storage/downloads`** 아래 파일을 쿼리로 지정해 **바이너리 스트림**으로 내려준다. JSON 래핑 없음.

### 구현 위치

| 레이어 | 파일 |
|--------|------|
| Route | `server/src/routes/api/v1/files.routes.ts` |
| Controller | `server/src/controllers/file.controller.ts` → `getFileDownload` |
| Service | `server/src/services/file-download.service.ts` |
| Web | `web/lib/api/files.ts` → `proxyFileDownload` (BFF 스트림 프록시), `web/utils/file-download.ts` → `buildAppFileDownloadPath` |

### Query

| 이름 | 필수 | 타입 | 설명 |
|------|------|------|------|
| `fileName` | **예** | string | `storage/downloads` 내 파일명 (**확장자 포함**). 경로 구분자 불가. 마지막 `.`으로 확장자 분리·검증 |
| `downloadAs` | **예** | string | `Content-Disposition`에 쓰일 저장 파일명 (**확장자 포함**). 동일 검증 규칙 |
| `deleteAfter` | 아니오 | boolean | `true`·`1`·`yes`면 전송 **성공 후** 서버 파일 삭제. 기본 `false` (`deleteAfterDownload` 별칭) |

#### 예시

```http
GET /api/v1/files/download?fileName=customer-import-template.xlsx&downloadAs=고객가져오기_양식.xlsx&deleteAfter=false
Cookie: easmo_session=…
```

### 성공 응답

- HTTP `200`
- `Content-Disposition: attachment; filename="…"` — `downloadAs` 값 사용
- `deleteAfter=true`이면 응답 전송이 끝난 뒤 `storage/downloads`의 해당 파일을 삭제

### 오류 응답

| HTTP | code | message | 조건 |
|------|------|---------|------|
| 401 | `41000003` | 로그인이 필요합니다. | 세션 쿠키 없음 |
| 401 | `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 만료·위조 토큰 |
| 400 | `40000026` | 파일 다운로드 요청 파라미터가 올바르지 않습니다. | 쿼리 형식·경로 탈취 시도 |
| 404 | `44000003` | 다운로드할 파일을 찾을 수 없습니다. | 파일 없음 |
| 500 | `50000014` | 파일 다운로드에 실패했습니다. | 스트리밍 오류 |

### 인증·권한 (현재)

- 세션 쿠키 필수 (`sessionContext`).

---

## 고객 가져오기 `API-CRM-IMPORT`

권한: `COMPANY_ADMIN` (`requireCompanyAdmin`). `companyId`는 세션. 스테이징 데이터는 **7일** 후 자동 삭제(`expiresAt`).

공통 구현:

| 레이어 | 파일 |
|--------|------|
| Routes | `server/src/routes/api/v1/customer-import.routes.ts` (마운트: `customers.routes.ts` → `/import`) |
| Controller | `server/src/controllers/customer-import.controller.ts` |
| Service | `customer-import-parse.service.ts`, `customer-import-mapping.service.ts`, `customer-import-preview.service.ts`, `customer-import-execute.service.ts`, `customer-import-job.service.ts` |
| Repository | `server/src/repositories/customer-import.repository.ts` |
| Web (서버) | `web/lib/api/customer-import.ts`, `web/lib/api/files.ts` |
| Web (브라우저) | `web/app/api/files/upload`, `web/app/api/customers/import/jobs/**` Route Handler — 페이지 `web/app/(main)/customers/upload` ([CRM-05](../../03-ui/crm/CRM-05-customer-import.md)) |

### POST `/api/v1/customers/import/jobs`

`POST /api/v1/files/upload`로 받은 `storedFileName`으로 `storage/uploads` 파일을 읽어 DB 스테이징(`CustomerImportColumn`, `CustomerImportStagingRow`)에 적재한다. 데이터 행 상한 **10,000**.

#### Body (JSON)

| 필드 | 필수 | 설명 |
|------|------|------|
| `storedFileName` | **예** | 업로드 API가 반환한 저장 파일명 (본인 `userId_` prefix만 허용) |
| `originalFileName` | 아니오 | UI 표시용 (미지정 시 `storedFileName` basename) |
| `csvDelimiter` | 아니오 | CSV 구분자 문자열(`csv-parse` 규칙). 기본 `,`. 탭은 `\t` 또는 `tab` (XLSX는 무시) |

#### 성공 `data`

`jobId`, `status`, `fileName`, `dataRowCount`, `columnCount`, `expiresAt`

#### 주요 오류

`40000028`–`40000036`, `44000004`, `50000015`

---

### GET `/api/v1/customers/import/jobs/:jobId`

작업 메타·`lastPreview`·`lastExecute`·`errorReportFileName` 요약.

#### 주요 오류

`44000005`

---

### GET `/api/v1/customers/import/jobs/:jobId/columns`

#### 성공 `data`

`columns[]`: `{ columnIndex, header }` (0-based)

---

### POST `/api/v1/customers/import/jobs/:jobId/mapping`

#### Body

| 필드 | 필수 | 설명 |
|------|------|------|
| `columnMappings` | **예** | `{ columnIndex, fieldKey }[]` — **파일의 모든 열을 넣을 필요 없음**. 포함된 열만 가져오기에 반영. `fieldKey` 빈 문자열 불가 |

`CompanyPolicy.customerIdentifierField` 매핑 필수. Web은 `GET /api/v1/company/list-columns`의 `fields[].isFixed === true`인 `fieldKey`로 클라이언트 선검증 ([CRM-05](../../03-ui/crm/CRM-05-customer-import.md)). preview/execute 시 ENUM은 `CompanyCustomerField.options`의 **code** 와 파일 셀만 일치해야 하고, 수신 동의(`CONSENT`)는 **`OPT_IN`** / **`OPT_OUT`** code 만 허용한다. TEXT·NUMBER 등은 trim 후 그대로 저장한다.

#### 주요 오류

`40000037`–`40000040`, `49000002`

---

### GET `/api/v1/customers/import/jobs/:jobId/preview/summary`

Job `summary`를 갱신하지 않고 스테이징 기준 검증만 수행한다. 건수만 반환한다.

#### Query

없음

#### 성공 `data`

`total`, `newCount`, `duplicateCount`, `errorCount`

#### 주요 오류

`40000042`, `44000005`, `50000016`

---

### GET `/api/v1/customers/import/jobs/:jobId/preview/rows`

동일 검증 결과의 행 목록을 페이지로 반환한다. 고객 목록 API와 같이 `columns`·`rows`·`meta` 형식이다.

#### Query

| 필드 | 필수 | 기본 | 설명 |
|------|------|------|------|
| `pageIndex` | 아니오 | `1` | 1 이상 정수 |
| `pageSize` | 아니오 | `20` | 1–100 정수 |

#### 성공 `data`

- `columns[]`: `fieldKey` `rowIndex` \| `identifier` \| `outcome` \| `errorMessage`, `label`, `dataType`, `fixed`, `sortable`, `filterable`
- `rows[]`: `id`(행 번호 문자열), `rowIndex`, `identifier`, `outcome`(신규·중복·오류), `errorMessage`

#### 성공 `meta`

`pageIndex`, `pageSize`, `total`, `hasNextPage`

#### 주요 오류

`40000042`, `44000005`, `50000016`

---

### POST `/api/v1/customers/import/jobs/:jobId/validation-errors/export`

가져오기 **완료(`COMPLETED`)** 후에만 호출. 스테이징을 재검증해 검증 오류만 CSV로 `storage/downloads`에 저장하고 `summary.errorReportFileName`을 갱신한다. Web STEP 4 오류 내역 다운로드: Route Handler `POST /api/customers/import/jobs/:jobId/export` ([CRM-05](../../03-ui/crm/CRM-05-customer-import.md)).

#### Body

없음

#### 성공 `data`

`errorCount`, `errorReportFileName` (`errorCount` 0이면 `null`)

오류 CSV 받기: `GET /api/v1/files/download` + `errorReportFileName`

#### 주요 오류

`44000005`, `49000003`, `50000018`

---

### POST `/api/v1/customers/import/jobs/:jobId/execute`

preview와 동일 검증 후 오류 행 제외·저장. `duplicateHandling`: 중복 시 갱신 또는 스킵.

#### Body

`duplicateHandling` **예** (`UPDATE` \| `SKIP`)

#### 성공 `data`

`createdCount`, `updatedCount`, `skippedCount`, `failedCount`

검증 오류 CSV는 `POST .../validation-errors/export` 후 `GET /files/download` 사용.

#### 주요 오류

`40000041`–`40000042`, `49000002`, `50000017`

---

### GET `/api/v1/customers/import/jobs/:jobId/rows`

실행 완료 후 `CustomerImportRow` 페이지. Query: `pageIndex` (기본 1), `pageSize` (기본 20, 최대 100). `meta`: `pageIndex`, `pageSize`, `total`, `hasNextPage`.