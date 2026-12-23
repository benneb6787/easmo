# Web 레이어 규칙 (`actions` · `lib` · `types` · 기타)

- 문서 ID: `DOC-WEB-LAYER`
- 관련: [web-api-client.md](./web-api-client.md), [project-structure.md](./project-structure.md)

Next.js `web/` 아래에서 **코드를 어디에 두고, 무엇을 import 할지**에 대한 규칙이다. Express 연동 세부는 [web-api-client.md](./web-api-client.md)를 따른다.

---

## 1. `lib` — 서버 데이터·인프라

### 1.1 역할

- **Express REST 호출** (`web/lib/api/*`)
- **Next 세션 쿠키** (`web/lib/auth/session.ts`)
- **API 응답 → 앱 모델 map** (`web/lib/map/*`)
- **세션 로드 등 서버 진입** (`web/lib/auth/app-session.ts` — `getAuthMe` 호출 후 `lib/map` 사용)
- 서버·클라이언트 공용 **정책 상수** (`web/lib/password-policy.ts`)

Server Component(RSC), layout, route handler, Server Action **내부**에서 호출한다. **조회(GET)는 RSC에서 `lib`를 직접 호출하는 것이 기본**이다. Server Action을 거치지 않는다.

### 1.2 하위 폴더

| 경로 | 책임 |
|------|------|
| `lib/api/` | `result.ts`, `request.ts`, `session-fetch.ts`, 도메인별 fetch·parse·**DTO** (`auth`, `customer`, `company` …). 상세는 [web-api-client.md](./web-api-client.md) §1 |
| `lib/api/session-fetch.ts` | Next `cookies()`로 Express 요청에 세션 쿠키 전달 (**서버 전용**) |
| `lib/auth/session.ts` | `easmo_session` set/delete, `Set-Cookie` 파싱 |
| `lib/map/` | API DTO → 앱/UI 모델 **map 함수** (`mapCustomerList`, `mapAuthMeToAppSession` 등). `lib/api`는 **`import type`으로 DTO만** 참조 |
| `lib/auth/app-session.ts` | `loadAppSessionFromApi`, `loadAppProfileFromApi` (`getAuthMe` + `lib/map/app-session`) |
| `lib/bff/` (선택) | 동일 `fetch("/api/...")`를 **여러 클라이언트**에서 쓸 때만 추출 |

### 1.3 EASMO: `lib/api`는 클라이언트에서 직접 import하지 않음

`buildSessionRequestInit`이 `next/headers`의 `cookies()`를 사용한다. 따라서 `web/lib/api/*` **함수**는 **브라우저 번들에서 직접 호출할 수 없다**. 클라이언트 조회는 `app/api/*/route.ts` + **컴포넌트 안 `fetch("/api/...")`** (§2.3). 별도 `client.ts` / `lib/bff`는 필수 아님.

### 1.4 인증 관련 파일 (역할 분리)

| 파일 | 고유 역할 |
|------|-----------|
| `lib/api/auth.ts` | Express HTTP(login/logout/me/changePassword), DTO·파싱. 로그인 성공 시 `createSession` 호출은 허용된 경계 예외 |
| `lib/auth/session.ts` | Next 쿠키 저장소만. API 호출 없음 |
| `lib/map/app-session.ts` | `AuthMeResult` → `AppSession` / 프로필 map |
| `lib/auth/app-session.ts` | 앱 세션·프로필 **로드** (`getAuthMe`). 쿠키 set/delete 없음 |
| `actions/auth/clearSession.ts` | 무효 세션 쿠키 삭제 (`clearSessionCookie`, `clearSessionCookieForAuthError`) |
| `types/AppSession.ts` | Context·레이아웃 UI용 타입 (로직·fetch 없음) |

파일을 하나로 합치지 않는다. 분산 체감은 **호출 진입점 통일·map 일관성**으로 줄인다 (§5 부채).

---

## 2. `actions` — 클라이언트 진입점·변경 작업

### 2.1 기본 정책

- **주력:** mutation(생성·수정·삭제), `<form action>`, `useActionState`, `redirect`, `revalidatePath` / `revalidateTag`
- **구현:** FormData 파싱, 화면용 한글 검증 메시지, `lib` 호출, 필요 시 `ApiResult` → `ActionResult` 매핑

### 2.2 읽기 vs 쓰기

```
클라이언트에서 데이터가 필요한가?
  ├─ 아니오 → RSC/layout에서 lib 직접
  └─ 예
       ├─ URL·초기 HTML로 충분한가? → RSC + props / searchParams (우선)
       ├─ 클라이언트만 pagination·debounce 등? → §2.3 예외
       └─ 폼 제출·로그아웃 등 변경? → actions
```

### 2.3 조회용 Server Action (예외)

클라이언트 조회는 **Next Route Handler**(`app/api/...` GET)에서 `lib/api`를 호출하고, 성공 시 **`lib/map`으로 앱 모델로 변환**한 뒤 JSON으로 내려준다. 브라우저는 **같은 URL로 `fetch`** 하며 `types`의 앱 모델로 파싱한다.

예: `app/api/customers/route.ts` → `getCustomers` → `mapCustomerList` → `CustomerList` → `fetch("/api/customers?...")` + `ApiResult<CustomersList>`.

**thin Server Action 조회**는 레거시·예외만 허용:

- **조건:** 파일·함수에 **예외 사유 주석**
- 신규 **GET 성격** 기능은 **Route Handler·RSC**를 먼저 검토하고 action 조회는 추가하지 않는다.

### 2.4 `ActionResult` vs `ApiResult`

| 계층 | 타입 | 위치 | 실패 시 메시지 필드 |
|------|------|------|---------------------|
| API 클라이언트 | `ApiResult<T>` | `lib/api/result.ts` | `errorMessage` |
| Server Action UI | `ActionResult<T>` | `actions/auth/result.ts` | `message` |

Action은 가능하면 `lib`의 `ApiResult`를 받아 `ActionResult`로만 변환한다. 두 타입을 혼동하지 않는다.

---

## 3. `types` — 타입 위치

### 3.1 재사용 범위(scope)

| 범위 | 위치 |
|------|------|
| 한 파일에서만 | 해당 `.tsx` / `.ts` 파일 내 |
| 한 라우트·기능 폴더 | `app/.../_components/types.ts` 등 |
| 앱 여러 모듈 | `web/types/*.ts` |
| HTTP JSON 계약 (DTO) | `web/lib/api/<domain>.ts` (파싱과 동일 파일) |
| 목록·폼 쿼리 등 UI와 공유 | `web/types/*.ts` (예: `CustomerListQuery`) |

**신규 코드:** import하는 모듈이 **2개 미만**이면 colocate, **2개 이상**이면 extract.

### 3.2 API DTO vs 앱 모델

- **`lib/api` DTO** (`AuthMeResult`, `CustomersListResult` …): parse 결과. 가능하면 `export` 없이 파일 내부 `type`; `lib/map`이 참조할 때만 `export type`. **클라이언트 컴포넌트 props에 DTO를 두지 않는다.**
- **`types` 앱 모델** (`CustomersList`, `AppSession`, `MenuGroup` …): `lib/map` 이후 RSC props·클라이언트 state·Context.
- **`lib/map`** (`mapCustomerList`, `mapAuthMeToAppSession` …): DTO → 앱 모델. `lib/api`는 **`import type`만**.
- DataGrid 등 **특정 UI 전용** 변환은 해당 컴포넌트에 colocate (예: `CustomerTable`의 `getDataGridColumns`).

**한 파일 안에 컴포넌트 props 타입과 API DTO를 섞지 않는다.**

### 3.3 `types/`에 두지 않는 것

- `createContext`, `useXxx` 등 **런타임 React 코드** → `context/` 또는 `components/ui/`
- 현재 위반: `types/Toast.ts` (후속: Context/`useToast` 이동)

### 3.4 폴더 구조

- 현재는 플랫 `web/types/*.ts` 유지.
- 파일당 하나의 응집 단위 (예: `Membership.ts` = `WorkspaceRole` + `MembershipInfo` + 라벨).
- `types/` 서브폴더는 파일 15개 이상 또는 팀 합의 시 검토.

### 3.5 세션 타입 정리 (목표 상태, 후속 구현)

- `UserInfo` / `WorkspaceInfo` / `MembershipInfo`를 **통째 삭제하고 `AuthMeResult`만 쓰지 않는다** (UI가 API에 묶임).
- 선택: 위 3타입을 `AppSession.ts` 한 파일에 인라인해 파일 수만 축소.
- `WorkspaceRole` literal은 **한 곳만** 정의하고 `lib/api/auth.ts` 파싱과 동기화.

---

## 4. `utils` · `config` · `hooks` · `context`

| 폴더 | 정의 |
|------|------|
| `utils/` | 앱 설정·도메인과 **무관한** 순수 함수 (I/O 없음). 예: `formatNumber` |
| `lib/` | Next·세션·API·`config` 의존 헬퍼 |
| `config/` | 정적 설정 (`navigation.ts` 등) |
| `hooks/` | React 훅만 |
| `context/` | React Context Provider·관련 훅 |

**breadcrumb:** `lib/navigation/breadcrumb.ts` (`getBreadcrumb`, `ROUTE_CONFIG` 의존).

---

## 5. 알려진 부채 (후속 작업)

1. ~~`types/Toast.ts` — Context/`useToast`를 `context/`로 이동~~ (완료: `context/ToastContext.tsx`, `types/Toast.ts`는 타입만)
2. ~~`getAuthMe` `cache()`, 프로필 `loadAppProfileFromApi` / `AppProfile`~~ (완료)
3. ~~`UserInfo` / `WorkspaceInfo` — `AppSession.ts` 인라인~~ (완료)
4. ~~`WorkspaceRole` — `lib/api/auth.ts`가 `types/Membership` 사용~~ (완료)
5. ~~`CustomerList` — Route Handler `GET /api/customers` + 컴포넌트 `fetch`~~ (완료)
6. ~~고객 목록 — `lib/map/customers-list.ts`, `types/Customer.ts`, Route Handler map~~ (완료)
7. ~~`utils/route.ts` — `lib/navigation/breadcrumb.ts`로 이동~~ (완료)
8. ~~`Permision` → `Permission` 리네임~~ (완료)
9. `company` 목록 컬럼 — DTO는 `lib/api/company.ts` 내부 타입; UI용 map·`types` (후속)

---

## 6. 새 기능 체크리스트

1. **호출 위치:** RSC면 `lib` 직접인가? 클라이언트 변경이면 `actions`인가?
2. **조회 예외:** thin action / Route Handler가 필요하면 사유를 주석·PR에 남겼는가?
3. **타입:** DTO는 `lib/api`에만? UI는 map 후 `types` 또는 colocate props인가?
4. **결과 타입:** `ApiResult`와 `ActionResult`를 섞지 않았는가?
5. **금지:** `types/`에 Context·훅을 추가하지 않았는가?

---

## 7. 참고 구현

- RSC 조회: `web/app/(main)/layout.tsx` → `loadAppSessionFromApi`
- Mutation action: `web/actions/auth/login.ts`, `changePassword.ts`, `logout.ts`
- 클라이언트 조회 BFF: `web/app/api/customers/route.ts` (`mapCustomerList`), `CustomerList` → `fetch("/api/customers")`
- map·고객 앱 타입: `web/lib/map/customers-list.ts`, `web/types/Customer.ts`
- API 클라이언트: [web-api-client.md](./web-api-client.md)