---
name: easmo-api-addition
description: >-
  Adds or extends EASMO Express REST APIs under /api/v1: layers (routes, controller,
  service, repository), response shape, numeric error codes, doc updates, and web
  lib/api clients (ApiResult + requestApi). Use when implementing a new server endpoint,
  API route, error code in server/src, web/lib/api fetch wrapper, api-spec,
  api-implemented, api-error-codes, or web-api-client.
---

# EASMO API 추가

`server`에 **새 REST API**를 만들거나 기존 API에 오류·경로·쿼리를 추가할 때 이 스킬을 따른다. **web에서 해당 API를 호출**할 때는 `docs/04-development/web-api-client.md`의 `ApiResult` 규격을 함께 적용한다.

기준 문서: `docs/02-design/api-spec.md`, **`docs/02-design/api-implemented.md`**, `docs/02-design/api-error-codes.md`, **`docs/04-development/web-api-client.md`**.

## 시작 전 읽기

1. `docs/02-design/api-spec.md` — 해당 도메인 섹션(경로·권한·응답 형식)이 있는지 확인. 없으면 사용자와 SPEC 정합 후 명세에 먼저 추가.
2. `docs/02-design/database-schema.md` — Prisma 모델·`companyId` 필터 규칙.
3. 참고 구현: `GET /api/v1/customers`
   - `server/src/routes/api/v1/customers.routes.ts`
   - `server/src/controllers/customer.controller.ts`
   - `server/src/services/customer-list.service.ts`
   - `server/src/repositories/customer.repository.ts`

## URL·라우팅

- Prefix: **`/api/v1`** (`server/src/app.ts` → `routes/api/v1/index.ts`).
- 도메인별 라우터: `routes/api/v1/<resource>.routes.ts` 생성 또는 기존 파일에 메서드 추가.
- `api/v1/index.ts`에 `router.use("/<path>", <router>)` 등록.

## 레이어 (backend 규칙)

| 레이어 | 역할 | 금지 |
|--------|------|------|
| **routes** | HTTP 메서드·경로, 미들웨어 연결 | 비즈니스 로직·Prisma |
| **controller** | `req` 파싱, `sendSuccess` / `sendApiError`, try/catch | Prisma 직접 호출 |
| **service** | 규칙·조합·`throw new ApiError(...)` | `res` 접근 |
| **repository** | Prisma 쿼리만 | HTTP·표시값 UI 로직 |

파일명 예: `customer.controller.ts`, `customer-list.service.ts`, `customer.repository.ts`.

## 성공 응답

`server/src/lib/api-response.ts`의 `sendSuccess` 사용.

- 단건/객체: `{ data: T }`
- 목록: `{ data: T, meta: { pageIndex, pageSize, total } }` (구현 기준; 목표 명세 `page`와 다르면 `api-implemented.md`에 명시)
- 목록 기본: `pageIndex` 1, `pageSize` 20, 최대 100.

## 오류 코드 (필수)

형식: **앞 2자리 + 뒤 6자리 숫자** (8자), 예 `40000003`.

| Prefix | HTTP | 용도 |
|--------|------|------|
| `40` | 400 | 검증·컨텍스트 |
| `41` | 401 | 인증 (예약) |
| `43` | 403 | 권한 (예약) |
| `44` | 404 | 없음 |
| `49` | 409 | 충돌 (예약) |
| `50` | 500 | 서버 |

**신규 API마다** 아래를 **같은 작업 단위**에서 갱신한다.

### A. 구현 카탈로그 (필수)

`docs/02-design/api-implemented.md`:

1. 상단 **인덱스 표**에 `메서드`, `경로`, 한 줄 설명 추가 (`✅` 상태).
2. 파일 하단 **템플릿**을 복사해 새 `## {METHOD} \`{경로}\`` 섹션 작성.
3. **Query / Path / Body** 표에 실제 파라미터 이름·필수 여부·기본값·의미를 코드(`parse*Query`, 미들웨어, DTO)와 **일치**시킨다.
4. 성공 HTTP·JSON 예시, 사용 오류 코드 표, 구현 파일 경로( route → controller → service → repository ) 기록.
5. 목표 `api-spec.md`와 파라미터명이 다르면 해당 섹션에 **명세 차이** 문단 추가 (예: `page` vs `pageIndex`).

기존 API **동작만 변경**한 경우(쿼리 이름·meta 필드 등): 해당 섹션만 수정하고 인덱스는 유지.

### B. 오류 코드 (엔드포인트에서 새 오류를 쓸 때)

1. `docs/02-design/api-error-codes.md` — 표에 `code`, `message`, HTTP, 비고(엔드포인트)
2. `server/src/lib/api-error-codes.ts` — prefix 그룹에 항목 추가 (**같은 prefix 내 미사용 6자리**)
3. `sendApiError` / `ApiError`만 사용 (임의 문자열 코드 금지)
4. `api-implemented.md` 해당 API의 **오류 응답** 표에도 같은 code 행 추가

도메인별 500은 가능하면 `5000000x`를 엔드포인트 단위로 분리(예: `50000002` 고객 목록).

## 테넌트·컨텍스트

- 회사 소속 데이터: repository/service에서 **`companyId` 필수 필터**.
- 현재 개발: `middleware/company-context.ts` — 쿼리 `companyId`. 인증 도입 후 세션으로 교체 (`api-spec` §1.2).
- 테넌트 필요한 라우트에 `companyContext` 적용.

## Web 클라이언트 (`web/lib/api` · `web/lib/map`)

Server 응답(`{ data }` / `{ error }`)과 별도로, **호출 함수의 반환 타입**은 항상:

```ts
type ApiResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; errorCode: string; errorMessage: string };
```

공통: `web/lib/api/result.ts`, `web/lib/api/request.ts` (`requestApi`). 상세는 [web-api-client.md](../../docs/04-development/web-api-client.md).

### 새 web API 함수 추가 절차

1. `api-implemented.md`에서 URL·쿼리·성공 JSON shape 확인.
2. `web/lib/api/<domain>.ts` — DTO·`parseSuccess`, `Promise<ApiResult<TData>>`. DTO는 가급적 파일 내부 `type`; map용만 `export type`.
3. UI와 공유하는 쿼리 타입은 `web/types/<Domain>.ts` (예: `CustomerListQuery`).
4. `requestApi(url, init, parseSuccess, apiErrorCode?)` — 4번째 인자로 INVALID_RESPONSE·NETWORK 메시지 오버라이드 가능 (`company.ts` 참고).
5. 앱/UI 모델이 DTO와 다르면 `web/lib/map/<feature>.ts` + `web/types/*`. RSC는 `mapXxx(result.data)`; 클라이언트 조회는 `app/api/.../route.ts`에서 map 후 `apiOk`.
6. Client Component는 `lib/api` 함수 import 금지. `fetch` + `ApiResult<앱모델>` (`result.ts`만 import 가능).

참고: `customer.ts` + `map/customers-list.ts` + `types/Customer.ts` + `app/api/customers/route.ts`.

**금지**: Client에서 `getXxx` 직접 호출, 실패를 `ok: true` 빈 데이터로 위장.

## 구현 체크리스트

새 API를 merge하기 전:

- [ ] `api-spec.md`에 메서드·경로·요약 응답 반영(또는 기존 행과 일치 확인)
- [ ] **`api-implemented.md` 인덱스 + 상세 섹션** 갱신 (쿼리 표·예시 URL·오류 표)
- [ ] 라우터 → controller → service → repository 연결
- [ ] 사용한 모든 오류가 `api-error-codes.md` + `api-error-codes.ts` + **`api-implemented.md` 오류 표**에 등록됨
- [ ] **web 연동 시** `web/lib/api` 함수 추가·`ApiResult` 준수 ([web-api-client.md](../../docs/04-development/web-api-client.md))
- [ ] `npm run build` (`server`) 통과

## 오류 코드 추가 예

문서(`api-error-codes.md` §3):

```markdown
| `44000002` | 고객을 찾을 수 없습니다. | 404 | `GET /api/v1/customers/:id` |
```

`api-error-codes.ts`:

```ts
export const ApiErrors44 = {
  // 기존 항목 유지
  customerNotFound: {
    code: "44000002",
    message: "고객을 찾을 수 없습니다.",
    httpStatus: 404,
  },
} as const satisfies Record<string, ApiErrorDefinition>;
```

Service:

```ts
throw new ApiError(ApiErrors44.customerNotFound);
```

Controller:

```ts
if (e instanceof ApiError) {
  sendApiError(res, e.definition);
  return;
}
```

## 범위 줄이기

- 명세에 없는 필드·동작은 임의로 넣지 않는다 → `PROJECT_SPEC` / `api-spec` 또는 사용자 확인.
- 한 PR에 API + web 연동까지 필요하면 web은 별도로 `api-spec` 응답 형식에 맞춘다.