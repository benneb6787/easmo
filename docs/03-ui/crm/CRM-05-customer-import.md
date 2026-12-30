# CRM-05. 고객 데이터 가져오기 (Customer Import)

## 1. 화면 개요

| 구분 | 상세 내용 |
|---|---|
| 화면 ID | CRM-05 |
| 화면명 | 고객 데이터 가져오기 |
| 화면 목적 | CSV / Excel 파일을 통한 고객 데이터 일괄 등록 및 업데이트 |
| 메뉴 여부 | 내부 화면 |
| 진입 경로 | CRM-01 > 고객 등록 > 파일 업로드 |
| 접근 권한 | 회사 관리자 |
| 주요 기능 | 파일 업로드, 컬럼 매핑, 데이터 검증·실행, 적용 결과 확인 |

**Web 라우트:** `web/app/(main)/customers/upload` (Breadcrumb: `customers-upload`)

> 레이아웃: [COMMON-01](../common/COMMON-01-layout.md) **콘텐츠 열** 기준. 스테퍼는 **md 이상**에서만 표시한다.

## 2. 단계 구성 (구현 기준 4 STEP)

과거 기획 초안의 「실행 확인(STEP 4)」「결과(STEP 5)」는 Web에서 **4단계**로 통합되어 있다.

| UI STEP | 제목 | 설명 |
|---------|------|------|
| 1 | 파일 업로드 | `POST /api/files/upload` 후 저장 파일 메타 확보 |
| 2 | 컬럼 매핑 | 파일 헤더 → `fieldKey` (부분 매핑 가능) |
| 3 | 데이터 검증 | preview summary·rows, 중복/오류 처리 선택 후 **다음** 시 `execute` |
| 4 | 적용 결과 확인 | 실행 건수, 오류 내역 다운로드, 고객 목록 이동 |

STEP 3 하단 **다음**이 서버 `POST .../execute`를 호출한다. 별도의 「가져오기 실행」 확인 화면은 없다.

## 3. Wireframe (요약)

### 3.1 STEP 1. 파일 업로드

- Drag & Drop / 파일 선택 (`.csv`, `.xlsx`)
- 업로드 진행 표시; **업로드 완료 전에는 다음 비활성**
- CSV 선택 시 **구분자** 입력 (기본 `,`, `\t` / `tab` 지원은 서버 파서 규칙 따름)
- 모바일: 하단 **뒤로가기** (이전 화면)

### 3.2 STEP 2. 컬럼 매핑

- 파일에서 읽은 **각 열**마다 서비스 속성 콤보
- **매핑 안 함** 선택 가능 (해당 파일 열은 `columnMappings`에 포함하지 않음)
- 헤더가 `fieldKey` 또는 필드 **라벨**과 같으면 자동 매칭 제안
- **회사 고객 식별 필드** (`GET /api/v1/company/list-columns`의 `fields[].isFixed === true`인 `fieldKey`, 서버는 `CompanyPolicy.customerIdentifierField`와 동일) **반드시 하나의 파일 열에 매핑**

### 3.3 STEP 3. 데이터 검증

- 요약: `GET .../preview/summary` — `total`, `newCount`, `duplicateCount`, `errorCount`
- 행 목록: `GET .../preview/rows` — 가상 스크롤·무한 페이지 (클라이언트 `pageSize` 100)
- 중복이 있을 때만 **중복 고객 처리** 라디오 (`UPDATE` \| `SKIP`) → execute body
- 오류가 있을 때 **오류 데이터 제외** 체크 — 진행 동의 UX. 서버 execute는 검증 오류 행을 **항상 제외**하고 저장한다 (`duplicateHandling`만 body로 전달)
- 전체가 오류(`errorCount === total`)이면 다음 불가
- 오류가 일부일 때 체크 없으면 다음 불가

### 3.4 STEP 4. 적용 결과 확인

- `createdCount`, `updatedCount`, `skippedCount`, `failedCount` 표시 (0건 항목은 숨김 가능)
- `failedCount > 0` 시 오류 CSV: `POST /api/customers/import/jobs/:jobId/export` → `GET /api/files/download`
- **이전** 버튼 없음, **스테퍼 클릭 비활성** (적용 완료 후 다른 단계로 이동하지 않음)
- **고객 목록으로 돌아가기** → `/customers`

## 4. 화면 구성 (상세)

### 4.1 STEP 1. 파일 업로드

- 클라이언트: `POST /api/files/upload` (multipart)
- 다음: `POST /api/customers/import/jobs` (`storedFileName`, CSV 시 `csvDelimiter`)
- 이후 `GET .../jobs/:jobId/columns`

### 4.2 STEP 2. 컬럼 매핑

- 파일 컬럼명 → `CompanyCustomerField.fieldKey` (UI는 라벨)
- `POST .../mapping` — `{ columnMappings: { columnIndex, fieldKey }[] }`
- **부분 매핑:** 매핑하지 않은 열은 body에 넣지 않음. 동일 `fieldKey` 중복 매핑 불가
- ENUM·동의: 실행 시 파일 값은 options **code** (`CONSENT`: `OPT_IN` / `OPT_OUT`)
- 매핑 저장 성공 시 `CustomerImportJob.summary`에 보관

### 4.3 STEP 3. 데이터 검증·실행

- Preview API는 job `summary`의 매핑을 사용하되 summary 건수 필드를 매 요청마다 갱신하지 않음
- **다음** 클릭 시 `POST .../execute` (`duplicateHandling` 필수)
- execute 응답 네 카운트가 모두 0이면 클라이언트가 실패로 처리 (의도적; 상세는 오류 리포트로 확인)

중복 고객 처리:

| 옵션 | API | 설명 |
|------|-----|------|
| 기존 고객 정보 업데이트 | `UPDATE` | 매핑 값으로 기존 고객 갱신 |
| 기존 고객 정보 유지 | `SKIP` | 중복 행 스킵 |

### 4.4 STEP 4. 결과

- Step 3에서 execute 성공 후 자동 진입
- 오류 export는 작업 **COMPLETED** 이후 서버 정책 따름 ([api-implemented.md](../../02-design/api-implemented.md) import export 절)

## 5. 위자드 탐색·무효화 (Web)

`UploadForm` 상태 모델 (구현 참고):

| 개념 | 설명 |
|------|------|
| `currentStepIndex` | 현재 보이는 단계 (0~3) |
| `maxUnlockedStepIndex` | 「다음」으로 통과한 최대 단계. 스테퍼로 이동 가능 범위 |
| `invalidateFromStep(n)` | n단계에서 데이터 변경 시 max를 **n**으로, n 이후 산출물 초기화 |

**변경 시 max를 내리는 경우 (요약)**

| 단계 | 트리거 | 초기화 (요약) |
|------|--------|----------------|
| 1 | 파일·업로드 결과·CSV 구분자 변경 | job, columns, mapping, summary, execute |
| 2 | 매핑 콤보 변경 | mapping 저장본, summary, execute |
| 3 | 중복 처리·오류 제외 체크 변경 | execute |

이전 단계로 **조회만** 돌아갈 때는 max를 유지한다 (스테퍼로 통과한 단계까지 이동 가능). STEP 4에서는 스테퍼·이전을 막는다.

**검증 요약 캐시:** 부모 `summary` + `lastJobIdRef`로 동일 `jobId`로 STEP 3 재진입 시 summary 한 줄 깜빡임 완화. `jobId` 변경·invalidate 시 summary 초기화 후 재조회.

## 6. 사용자 액션

| 액션 | 동작 |
|------|------|
| 파일 선택 | 업로드 API 호출, 완료 후 다음 가능 |
| 컬럼 매핑 | 열별 속성 또는 「매핑 안 함」 |
| 중복 처리 방식 | `UPDATE` / `SKIP` |
| 오류 데이터 제외 | 체크 시에만 STEP 3 다음 허용 (오류 건수 > 0일 때) |
| 이전 | STEP 1~3에서 이전 단계 (STEP 4 제외) |
| 다음 | 단계별 API 후 다음 단계; STEP 3에서는 execute 포함 |
| 스테퍼 클릭 | `maxUnlockedStepIndex` 이하, STEP 4 잠금 시 불가 |
| 오류 다운로드 | STEP 4, export + 파일 다운로드 |
| 고객 목록으로 | STEP 4 primary → `/customers` |

## 7. 유효성 검사

### 파일

- CSV / XLSX, 서버 업로드·job 생성 단계 검증 (크기 한도 등은 API 문서)

### 컬럼 매핑

- 서버: 식별 `fieldKey` 매핑 필수 (`40000040`)
- 클라이언트: `isFixed` 필드가 매핑 목록에 포함되는지 확인, 중복 `fieldKey`, 최소 1열 이상 매핑
- 미매핑 열은 API에 전송하지 않음 (UI 전용 「매핑 안 함」 값)

### 데이터 검증·실행

- Preview 단계: 행별 신규/중복/오류
- Execute: 오류 행 제외 후 저장; 중복은 `duplicateHandling` 적용

## 8. UI 상태 (개념)

- Initial / Uploading / File ready
- Mapping / Validating (preview 로딩)
- Ready to execute (STEP 3, 조건 충족)
- Executing (다음 처리 중 `advancing`)
- Completed (STEP 4)
- API 오류: `useApiFetch` 토스트 등 공통 처리

## 9. 예외 처리 및 정책

### 9.1 중복 식별 기준

- 회사 `customerIdentifierField` (목록 API `isFixed`) 기준
- Customer.id는 내부 불변 ID; 회사 식별값은 정책 필드·`externalId` 등으로 관리

### 9.2 기존 고객 업데이트

- `UPDATE` 시 매핑 값 반영; 빈 셀은 기존 값 유지(덮어쓰지 않음)
- `SKIP` 시 중복 행 미갱신

### 9.3 파일 내부 중복

- 동일 식별값 다중 행 검출·표시; 임의로 마지막 행만 채택하지 않음

### 9.4 수신 동의

- `CustomerConsent` 분리; `OPT_IN` / `OPT_OUT` code만 허용

### 9.5 데이터 저장

- 검증 오류 행은 execute에서 제외
- 일부 `failedCount`는 execute 성공 응답으로 반환 가능; 상세는 오류 CSV

### 9.6 권한

- 회사 관리자; 세션 `companyId` 스코프

## 10. Web 구현 참고 (2026-12)

| 경로 | 역할 |
|------|------|
| `web/app/(main)/customers/upload/page.tsx` | RSC: `getCompanyListColumns` → `UploadForm` |
| `web/app/(main)/customers/upload/_components/UploadForm.tsx` | 위자드·상태·단계 전환 API |
| `UploadFormStep1` ~ `Step4` | 단계 UI |
| `_hooks/useSummary.ts` | preview summary (`jobId`·`lastJobIdRef`) |
| `_hooks/useImportPreviewRows.ts` | preview rows 페이지 (STEP 3 마운트 시 fetch) |
| `_constants/column-mapping.ts` | `IMPORT_COLUMN_SKIP_VALUE` (매핑 안 함, API 미전송) |
| `web/app/api/files/upload`, `web/app/api/customers/import/**` | Route Handler → `lib/api` (클라이언트는 `fetch("/api/...")`) |

연동 API 목록: [api-implemented.md](../../02-design/api-implemented.md) 고객 import 절, [api-spec.md](../../02-design/api-spec.md).