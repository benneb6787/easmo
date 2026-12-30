# 고객 Web — 목록·폼 최종 확인 체크리스트

고객 CRM Web **목록·상세·가져오기** 구현 이후, **최종 QA·연동 마무리** 때 확인할 항목입니다.  
현재 반영 상태: [web-customer-list-api-followup.md](./web-customer-list-api-followup.md) § «Web 구현 스냅샷».

---

## 1. 고객 목록 (CRM-01) — 헤더 정렬

| # | 확인 항목 | 기대 동작 | 비고 |
|---|-----------|-----------|------|
| 1.1 | 정렬 UI 노출 | `columns[].sortable === true` 인 컬럼만 헤더에서 정렬 트리거 | API 메타 연동 필요 |
| 1.2 | 단일 컬럼 정렬 | 동시에 적용되는 정렬은 1컬럼 (`sortField` + `sortOrder`) | [api-spec](../02-design/api-spec.md) · [api-implemented](../02-design/api-implemented.md) |
| 1.3 | 정렬 해제 | 해당 컬럼 정렬 해제 시 쿼리에서 `sortField` 제거 | UX 정책 확정 |
| 1.4 | 목록 초기화 | 정렬 변경 시 `pageIndex=1`, 무한 스크롤 누적 행·스크롤 위치 리셋 | `scrollResetKey` 패턴 |
| 1.5 | 검색·삭제 후 유지 | 정렬 적용 중 검색/삭제 새로고침 시 정렬 상태 유지 여부 | 기획과 일치하는지 |
| 1.6 | Route Handler | `GET /api/customers` → Express `sortField`·`sortOrder` 전달 | `web/app/api/customers/route.ts` |
| 1.7 | 고정 컬럼 | 식별(`fixed` / `isFixed`) 컬럼도 정렬 가능한지 API·기획 일치 | |

**현재 상태:** 미구현 (목록 API는 정렬 쿼리 지원, Web UI·BFF 프록시 미연동).

---

## 2. 고객 목록 (CRM-01) — 헤더 필터

| # | 확인 항목 | 기대 동작 | 비고 |
|---|-----------|-----------|------|
| 2.1 | 필터 UI 노출 | `columns[].filterable === true` 인 컬럼만 (현재 서버: **ENUM** 위주) | |
| 2.2 | ENUM 다중 선택 | `filter=fieldKey:code1,code2` 반복 파라미터, 필드 간 **AND** | [web-customer-list-api-followup.md](./web-customer-list-api-followup.md) §3 |
| 2.3 | 옵션 출처 | ENUM 라벨·코드 (`CompanyCustomerField.options` 또는 columns 확장) | |
| 2.4 | 목록 초기화 | 필터 변경 시 `pageIndex=1`, 누적 버퍼 초기화 | |
| 2.5 | 필터 활성 표시 | 헤더에 필터 적용 뱃지/아이콘 | CRM-01 §3.4.2 |
| 2.6 | 검색과 조합 | 단일 `search` + 컬럼 필터 동시 적용 시 `meta.total` 일치 | easmo / partner 테넌트 |
| 2.7 | 빈 결과 | Search Empty UI vs Error 구분 | |

**현재 상태:** 미구현.

---

## 3. 고객 상세·등록 폼 — «고객 속성 변경» 다중 선택

상세·등록 공통 `CustomerForm` → `SettingFieldContext` → `List` (`selectionMode="multiple"`).

| # | 확인 항목 | 기대 동작 | 현재 구현 메모 |
|---|-----------|-----------|----------------|
| 3.1 | UI 다중 선택 | 부가 필드 목록에서 여러 fieldKey 동시 체크 | List 컴포넌트 다중 모드 |
| 3.2 | 상태 반영 | 선택 추가 시 해당 필드 입력 행 표시, 해제 시 제거 | `handleSelectedFieldsChange` |
| 3.3 | **한 번에 여러 건 변경** | List에서 여러 필드를 한 번에 토글할 때 모두 반영 | 구현은 add/remove **각 1건씩**만 처리 — **확인 필요** |
| 3.4 | 저장 | PATCH/POST 본문에 동적으로 추가된 fieldKey 포함 | `FormData` |
| 3.5 | 저장 후 동기화 | PATCH 성공 후 서버 응답과 폼 일치 (`saveRevision` key 리마운트) | 상세만 |
| 3.6 | 등록 후 | POST 성공 → `/customers/:id` 이동 | |

**권장 QA 시나리오 (3.3):**

1. 상세(관리자) → «고객 속성 변경»에서 **체크 2개 이상 동시에** 켜기/끄기  
2. 기대: 부가 정보 영역에 필드가 **전부** 즉시 반영  
3. 실패 시: 핸들러를 «diff 전체» 기준으로 수정할지, List를 단일 변경 이벤트만 내도록 제한할지 **기획 결정**

---

## 4. 이미 구현됨 — 회귀만 확인 (요약)

| 영역 | 확인 포인트 |
|------|-------------|
| 목록 검색 | 단일 입력, debounce, `search` (식별값 + name 컬럼 노출 시) |
| 무한 스크롤 | `pageIndex` 증가, load-more 오류 재시도, abort 시 로딩 플래그 |
| 컬럼 설정 | `POST /api/company` list-columns, `isFixed` 제외, 상한 |
| 목록 삭제 | 관리자, 삭제 모드 → 다중 선택 → 삭제/취소, 연타 방지, 삭제 후 검색 유지·`pageIndex=1` |
| 상세 편집 | 관리자만 편집·«변경» PATCH; MEMBER readOnly |
| 별도 수정 URL | **없음** — CRM-04 라우트 미사용 ([CRM-02 §8](../03-ui/crm/CRM-02-customer-detail.md)) |
| 오류 | `44000002` → not-found; 그 외 `CustomerError`; 목록 SSR 실패 동일 |
| 가져오기 | [CRM-05](../03-ui/crm/CRM-05-customer-import.md) — 4단계 위자드, 스테퍼(md+), STEP4 잠금, 부분 매핑·`isFixed` 식별 필드 |

---

## 5. 참고 링크

- UI 명세: [CRM-01](../03-ui/crm/CRM-01-customer-list.md), [CRM-02](../03-ui/crm/CRM-02-customer-detail.md), [CRM-05](../03-ui/crm/CRM-05-customer-import.md)
- API 연동 잔여: [web-customer-list-api-followup.md](./web-customer-list-api-followup.md)
- 코드 루트: `web/app/(main)/customers/`