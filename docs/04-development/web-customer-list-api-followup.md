# 고객 목록 API 변경 — Web 연동 가이드

server 목록 API·목업 시드가 고객 식별자·목록 합의(플랜 v3) 방향으로 갱신되었습니다. Web 연동은 [web-api-client.md](./web-api-client.md) 패턴을 따릅니다.

## Web 구현 스냅샷 (2026-12)

| 기능 | 상태 | 코드·비고 |
|------|------|-----------|
| 목록 RSC + 클라이언트 refetch | ✅ | `customers/page.tsx`, `useCustomerList` |
| 검색 (`search`, debounce) | ✅ | `CustomerToolbar` — 식별값·고객명(컬럼 노출 시) |
| 무한 스크롤 | ✅ | `pageIndex` / `hasNextPage`, DataGrid infinite |
| 컬럼 설정 (`list-columns`) | ✅ | `SettingColumnContext`, `POST /api/company` |
| 목록 다중 삭제 | ✅ | 관리자 · 삭제 모드 · `DELETE /api/customers` |
| 고객 등록 | ✅ | `/customers/new` → `POST /api/customers` |
| 고객 상세 + **상세에서 수정** | ✅ | `/customers/[id]` — **별도 `/edit` 라우트 없음** ([CRM-02](../03-ui/crm/CRM-02-customer-detail.md) §8) |
| SSR/조회 오류 UI | ✅ | `CustomerError`, 상세 `44000002` → `not-found` |
| 파일 가져오기 (CRM-05) | ✅ | `(main)/customers/upload`, `fetch /api/files/upload`, `fetch /api/customers/import/**` — [CRM-05](../03-ui/crm/CRM-05-customer-import.md) |
| 컬럼 메타 `fixed`/`sortable`/`filterable` | ⏳ | DTO·map 미확장 |
| 헤더 정렬·필터 UI + BFF 쿼리 | ⏳ | [web-customer-verification-checklist.md](./web-customer-verification-checklist.md) §1·§2 |

고객 화면 최종 QA 체크리스트: [web-customer-verification-checklist.md](./web-customer-verification-checklist.md).

---

아래 **컬럼 메타·정렬·필터** Web UI·프록시는 아직 미연동입니다.

## 1. `GET /api/v1/customers` 응답 `columns[]`

### 변경 요약

각 컬럼에 메타 필드가 추가됩니다.

| 필드 | 타입 | 의미 |
|------|------|------|
| `fixed` | boolean | `true` = 회사 식별 필드(`CompanyPolicy.customerIdentifierField`) 고정 컬럼 |
| `sortable` | boolean | 헤더 정렬 UI 노출 여부 (현재는 노출 컬럼 전부 `true`) |
| `filterable` | boolean | ENUM 컬럼만 `true` — 헤더 필터 UI |

내부 PK(`Customer.id`)는 **`rows[].id`에만** 있고 `columns`에는 없습니다.

### Web 수정 위치

| 파일 | 작업 |
|------|------|
| [web/lib/api/customer.ts](../../web/lib/api/customer.ts) | DTO `CustomerColumnDto` parse에 `fixed?`, `sortable?`, `filterable?` 추가. unknown이면 기본값(`false`) |
| [web/lib/map/customers-list.ts](../../web/lib/map/customers-list.ts) | `mapCustomerList`에서 `types/Customer`의 `CustomerListColumn`에 동일 필드 전달 |
| [web/types/Customer.ts](../../web/types/Customer.ts) | `CustomerListColumn` 앱 모델 확장 |
| [web/app/(main)/customers/_components/CustomerTable.tsx](../../web/app/(main)/customers/_components/CustomerTable.tsx) | `keyExpr="id"` 유지. `/customers/${row.id}`는 **반드시 `rows[].id`(cuid)** — 식별 컬럼 값 URL 금지 |
| DataGrid / 헤더 컴포넌트 (추후) | `column.fixed`로 고정 열 스타일, `sortable`/`filterable`로 헤더 팝업 노출 |

### 예시 응답 (easmo 데모 테넌트)

```json
{
  "data": {
    "columns": [
      {
        "fieldKey": "companyCustomerId",
        "label": "고객 ID",
        "dataType": "TEXT",
        "fixed": true,
        "sortable": true,
        "filterable": false
      },
      {
        "fieldKey": "name",
        "label": "고객명",
        "dataType": "TEXT",
        "fixed": false,
        "sortable": true,
        "filterable": false
      }
    ],
    "rows": [
      {
        "id": "560299192940260",
        "companyCustomerId": "EASM-000001",
        "name": "김민준",
        "email": "contact.000001@demo.easmo.kr",
        "phone": "—"
      }
    ]
  },
  "meta": { "pageIndex": 1, "pageSize": 20, "total": 1000 }
}
```

표시 문자열이 빈 CORE는 `—`로 내려올 수 있음(기존과 동일).

## 2. 검색 `search` 쿼리

| 항목 | 동작 |
|------|------|
| 항상 | `Customer.externalId` 부분 일치 (대소문자 무시) |
| 조건 | `name`이 **현재 회사 목록 선택 컬럼**에 있을 때만 `name`도 검색 |
| 제외 | 이메일·전화는 `search` 대상 아님 |

Web은 기존처럼 단일 검색창 → `search` 파라미터 하나면 됩니다. placeholder 문구만 «고객 ID·고객명» 등으로 조정 가능.

**수정 위치**: [CustomerToolbar.tsx](web/app/(main)/customers/_components/CustomerToolbar.tsx) 문구, [CustomerList.tsx](web/app/(main)/customers/_components/CustomerList.tsx) / [web/app/api/customers/route.ts](web/app/api/customers/route.ts) — 쿼리 전달은 현 구조 유지.

## 3. 정렬·필터 쿼리 (API 반영됨 / Web UI·프록시 미연동)

목록 API에 아래 쿼리가 **추가될 예정**입니다. Web은 컬럼 헤더 UX와 함께 연동합니다.

### 정렬

```http
GET /api/v1/customers?sortField=name&sortOrder=asc
```

- `sortField`: 응답 `columns[].fieldKey` 중 하나
- `sortOrder`: `asc` | `desc`
- 동시 1컬럼

### 필터 (ENUM만, A안)

```http
GET /api/v1/customers?filter=customerGrade:VIP,GOLD&filter=region:SEOUL
```

- 반복 파라미터 `filter`
- 값: `fieldKey:code1,code2` (raw code, URL 인코딩)
- 여러 필드는 AND

### Web 작업 체크리스트 (추후)

1. [web/lib/api/customer.ts](../../web/lib/api/customer.ts) — `CustomerListQuery`(`types/Customer.ts`)에 `sortField?`, `sortOrder?`, 필터 필드 또는 쿼리 빌더
2. [web/app/api/customers/route.ts](web/app/api/customers/route.ts) — 위 파라미터를 Express API로 전달
3. [CustomerList.tsx](web/app/(main)/customers/_components/CustomerList.tsx) — 정렬·필터 변경 시 `pageIndex` 1로 리셋, 무한 스크롤 버퍼 초기화
4. DataGrid 헤더 — `filterable`인 컬럼만 ENUM 옵션 선택 UI (`CompanyCustomerField.options`는 list-columns API 또는 columns 확장 시 옵션 제공 여부 확인)

## 4. `GET /api/v1/company/list-columns` — `isFixed`

컬럼 설정 UI용. `CompanyListColumn` DB에 없는 `customerIdentifierField`도 `fields[]`에 포함된다.

| 필드 | 의미 |
|------|------|
| `maxListColumns` | 선택 컬럼 상한 (`isFixed` 제외) |
| `selectedListColumnCount` | 현재 노출 중인 선택 컬럼 수 (`isFixed` 제외). UI `selectedListColumnCount / maxListColumns` |
| `isFixed` | `true` = 식별 필드 — 설정 팝업에서 해제·드래그 비활성 |
| `listSortOrder` | 식별 필드는 항상 `0`. 선택 컬럼은 DB `sortOrder + 1`. `null` = 미표시 |

Web: `types/Company.ts` `ListColumnField.isFixed`, `lib/api/company.ts` 파서. `PUT` 본문 `fieldKeys`에는 식별 `fieldKey` 넣지 않음.

## 5. 목업 로그인·테넌트 (개발용)

시드 계정·회사 PK가 `mock_*` 없이 정리되었습니다. 로그인 샘플:

| 이메일 | 회사 | 역할 |
|--------|------|------|
| demo.admin@easmo.kr | 데모 마케팅 | COMPANY_ADMIN |
| demo.member@easmo.kr | 데모 마케팅 | MEMBER |
| demo.admin@partner.kr | 파트너 리테일 | COMPANY_ADMIN |
| demo.member@partner.kr | 파트너 리테일 | MEMBER |

비밀번호: `Demo1234!`

- **easmo**: 식별 `companyCustomerId`(라벨 «고객 ID»), 이메일/전화 일부 null
- **partner**: 식별 `email`, 고객 50명 전원 이메일 보유

DB에 예전 `mock_*` 회사/고객이 남아 있으면 `SEED_FORCE=1`로 해당 테넌트 고객 재생성 또는 migrate 후 전체 시드.

## 6. 타입 호환 (당장 깨지지 않게)

`columns`에 새 필드를 추가만 하므로, web이 필드를 읽지 않으면 **기존 그리드는 동작**합니다. 다만:

- 식별 고정 컬럼이 API에서 **맨 앞**에 오므로 컬럼 순서가 바뀝니다.
- `companyCustomerId` fieldKey가 easmo 목록에 나타납니다 — `dataField`로 바인딩 가능해야 합니다.

`CustomerListColumn` / DTO를 확장하지 않아도 런타임은 동작할 수 있으나, TypeScript strict 시 `lib/api` 파서·`mapCustomerList`·`types/Customer` 갱신을 권장합니다.