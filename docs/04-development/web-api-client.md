# Web API 클라이언트 규격

- 문서 ID: `DOC-WEB-API`
- 관련: [api-spec.md](../02-design/api-spec.md), [api-error-codes.md](../02-design/api-error-codes.md), [api-implemented.md](../02-design/api-implemented.md), [web-layer-conventions.md](./web-layer-conventions.md)

본 문서는 **HTTP·`ApiResult` 계층**만 다룬다. 요청 파라미터·응답 DTO 타입은 도메인 `web/lib/api/<domain>.ts`에 둔다. 레이아웃·Context용 앱 모델(`AppSession` 등)과 `actions`/`types` 배치는 [web-layer-conventions.md](./web-layer-conventions.md)를 따른다.

## 1. 위치

- 공통: `web/lib/api/result.ts`, `web/lib/api/request.ts`
- 도메인: `web/lib/api/<domain>.ts` (예: `customer.ts`)

Server는 `{ data }` / `{ data, meta }` / `{ error }` 형식을 유지한다. **Web은 UI에서 쓰기 쉬운 `ApiResult`로 한 번 더 감싼다.**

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
| `data` | 화면·훅에 넘길 **도메인 DTO** (서버 `data`를 가공한 값 포함) |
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

1. 도메인 파일에 **요청 파라미터 타입**·**`TData` 타입** 정의.
2. `requestApi(url, init, parseSuccess, options?)` 호출.
3. `parseSuccess`에서 서버 payload 검증 후 `TData` 반환, 실패 시 `null`.
4. 공개 함수 반환 타입: `Promise<ApiResult<TData>>` (별칭 `GetXxxResult` 가능).

예: `getCustomers` → `ApiResult<CustomersListResult>`.

### UI에서의 처리

```ts
const result = await getCustomers(companyId, query);
if (!result.ok) {
  // result.errorCode, result.errorMessage
  return;
}
// result.data
```

- **Empty**(0건)는 `ok: true` + `data.rows.length === 0`으로 구분한다. `ok: false`는 **실패**만.

## 4. 새 API 추가 시 체크리스트

- [ ] `api-implemented.md` 기준 URL·쿼리·응답 확인
- [ ] `web/lib/api/<domain>.ts`에 함수 추가, 반환 `ApiResult<TData>`
- [ ] `requestApi` 사용 (동일 fetch·오류 파싱 재사용)
- [ ] Server에 새 `error.code`가 있으면 [api-error-codes.md](../02-design/api-error-codes.md)와 이미 동기화되어 있는지 확인

## 5. 참고 구현

- `web/lib/api/customer.ts` — `getCustomers`
- `web/lib/api/company.ts` — `getCompanyListColumns`, `updateCompanyListColumns`