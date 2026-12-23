# Web API 클라이언트 규격

- 문서 ID: `DOC-WEB-API`
- 관련: [api-spec.md](../02-design/api-spec.md), [api-error-codes.md](../02-design/api-error-codes.md), [api-implemented.md](../02-design/api-implemented.md), [web-layer-conventions.md](./web-layer-conventions.md)

본 문서는 **HTTP·`ApiResult` 계층**(`web/lib/api`)만 다룬다. Express 성공 본문은 `{ data }` / `{ data, meta }` / 실패는 `{ error }` 형식을 유지하고, **호출 함수는 `ApiResult<TData>`로 한 번 더 감싼다.**

앱/UI 모델(`CustomersList`, `AppSession` …)과 DTO→앱 **map**은 `web/lib/map/*`, `web/types/*`에 둔다. 레이어 전체는 [web-layer-conventions.md](./web-layer-conventions.md)를 따른다.

## 1. 위치

### 1.1 `web/lib/api` (서버 전용 호출)

| 파일 | 역할 |
|------|------|
| `result.ts` | `ApiResult`, `apiOk`, `apiFail`, `ClientErrorCode` — **클라이언트에서 타입·헬퍼 import 가능** (`cookies()` 없음) |
| `request.ts` | `requestApi`, `ApiErrorPayload`, `ApiErrorCode` |
| `session-fetch.ts` | `buildSessionRequestInit` — `next/headers` `cookies()` (**서버 전용**) |
| `auth.ts` | `postLogin`, `postLogout`, `getAuthMe`, `postChangePassword` 등 |
| `customer.ts` | `getCustomers` |
| `company.ts` | `getCompanyListColumns`, `updateCompanyListColumns` |

도메인 파일은 **플랫** `web/lib/api/<domain>.ts`만 추가한다. (`auth_bak.ts` 등 백업 파일은 규격 아님.)

### 1.2 DTO·쿼리 타입 배치

| 종류 | 위치 | 비고 |
|------|------|------|
| 파싱 결과 DTO | 해당 `lib/api/<domain>.ts` | 대부분 `type`으로 파일 내부에 두고, map이 필요하면 `export type` (예: `CustomersListResult`) |
| 목록 조회 쿼리 등 UI와 공유하는 파라미터 | `web/types/<Domain>.ts` | 예: `CustomerListQuery` — `getCustomers` 인자와 RSC·클라이언트 state가 동일 타입 |
| 앱/UI 모델 | `web/types/*` | map **이후** props·state (`CustomersList`, `AppSession` …) |

**금지:** Client Component에서 `web/lib/api/*` **함수** import (`getCustomers`, `getAuthMe` …). 조회는 `app/api/*/route.ts` + `fetch("/api/...")`.

### 1.3 `web/lib/map` (DTO → 앱 모델)

| 파일 | 예 |
|------|-----|
| `map/app-session.ts` | `mapAuthMeToAppSession`, `mapAuthMeToAppProfile` |
| `map/customers-list.ts` | `mapCustomerList` |

map 모듈은 DTO를 **`import type`만** `lib/api`에서 참조한다. RSC·Route Handler에서 `getXxx` 성공 후 map하고, 브라우저로 내려보낼 JSON은 **앱 모델** 기준으로 맞춘다 (예: `app/api/customers/route.ts` → `apiOk(mapCustomerList(result.data))`).

## 2. 결과 타입 (`ApiResult`)

모든 `web/lib/api/*` 함수의 **공개 반환 타입**은 아래 discriminated union을 사용한다.

```ts
type ApiResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; errorCode: string; errorMessage: string };
```

| 필드 | 설명 |
|------|------|
| `ok` | 성공 여부 (TypeScript 판별자) |
| `data` | **`lib/api` 파싱 결과 DTO** (`CustomersListResult` 등). UI에 직접 쓰지 않고 `lib/map` 거친 뒤 `types` 앱 모델 사용 (Route Handler가 map한 경우 클라이언트 `fetch`의 `data`는 이미 앱 모델) |
| `errorCode` | 서버 `error.code` (8자리 문자열). 없으면 `CLIENT_*` |
| `errorMessage` | 화면 표시용. 서버 `error.message` 우선 |

### 클라이언트 전용 `errorCode`

| 코드 | 의미 |
|------|------|
| `CLIENT_HTTP` | HTTP 실패, 본문에 `error.code` 없음 |
| `CLIENT_NETWORK` | `fetch` 예외 |
| `CLIENT_INVALID_RESPONSE` | HTTP 200이지만 JSON shape 검증 실패 |

서버 카탈로그 코드는 [api-error-codes.md](../02-design/api-error-codes.md)를 따른다.

## 3. 구현 패턴

1. `api-implemented.md` 기준으로 성공 JSON shape 확인.
2. 도메인 파일에 **DTO(`TData`)**·`parseSuccess(json): TData | null` 정의 (DTO 필드 타입은 가능하면 파일 내부 `type`).
3. 쿼리/바디 타입이 UI·RSC와 같으면 `web/types/<Domain>.ts`에 두고 `lib/api`에서 import.
4. `requestApi(url, init, parseSuccess, apiErrorCode?)` 호출.
   - 4번째 인자 `apiErrorCode`: 파싱 실패·네트워크 시 쓸 도메인별 메시지/코드 오버라이드 (선택). 미지정 시 `ClientErrorCode`.
5. 공개 함수: `Promise<ApiResult<TData>>`.

예: `getCustomers(searchParams: CustomerListQuery)` → `ApiResult<CustomersListResult>`.

### 서버·UI 처리

**RSC / layout**

```ts
const result = await getCustomers({ search: "", pageIndex: 1, pageSize: 100 });
if (!result.ok) {
  // emptyCustomersList() 등
  return;
}
const list = mapCustomerList(result.data); // lib/map
```

**Route Handler (클라이언트 `fetch`용)**

```ts
const result = await getCustomers({ search, pageIndex, pageSize }, { signal });
if (!result.ok) return NextResponse.json(result);
return NextResponse.json(apiOk(mapCustomerList(result.data)));
```

**Client Component**

```ts
const json = await response.json();
const result = json as ApiResult<CustomersList>; // Route Handler가 map한 shape
```

- **Empty**(0건)는 `ok: true` + `rows.length === 0`. `ok: false`는 **실패**만.

## 4. 새 API 추가 시 체크리스트

- [ ] `api-implemented.md` 기준 URL·쿼리·응답 확인
- [ ] `web/lib/api/<domain>.ts` — `parseSuccess` + 공개 함수, 반환 `ApiResult<TData>`
- [ ] UI에 쓸 모델이 DTO와 다르면 `web/types/*` + `web/lib/map/*` + (클라이언트 조회 시) Route Handler map
- [ ] `requestApi` 사용
- [ ] Server에 새 `error.code`가 있으면 [api-error-codes.md](../02-design/api-error-codes.md) 동기화

## 5. 참고 구현

| 구분 | 경로 |
|------|------|
| API | `web/lib/api/customer.ts` — `getCustomers` |
| map | `web/lib/map/customers-list.ts` — `mapCustomerList` |
| 앱 타입 | `web/types/Customer.ts` — `CustomersList`, `CustomerListQuery` |
| BFF | `web/app/api/customers/route.ts` |
| 클라이언트 조회 | `web/app/(main)/customers/_components/CustomerList.tsx` → `fetch("/api/customers")` |
| API (company) | `web/lib/api/company.ts` — `getCompanyListColumns`, `updateCompanyListColumns` (DTO 타입은 파일 내부, map은 후속) |
| 인증 map | `web/lib/map/app-session.ts` — `lib/auth/app-session.ts`에서 로드 시 사용 |