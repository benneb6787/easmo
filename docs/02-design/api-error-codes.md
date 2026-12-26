# API 오류 코드

- 문서 ID: `DOC-06-ERR`
- 버전: 0.1
- 관련: [api-spec.md](./api-spec.md) §1.3, `server/src/lib/api-error-codes.ts`

## 1. 형식

| 구간 | 길이 | 설명 |
|------|------|------|
| 앞 2자리 | 2 | **유형·도메인 군** (같은 유형은 동일 prefix) |
| 뒤 6자리 | 6 | 숫자만 (`000001` …). **동일 prefix 내에서 서로 다른 코드** |

문자열 8자 예: `40000001`, `44000001`, `50000002`.

응답 본문:

```json
{
  "error": {
    "code": "40000001",
    "message": "companyId 쿼리 파라미터가 필요합니다.",
    "details": []
  }
}
```

`message`는 사용자·화면용 기본 문구이다. 서버 구현은 `api-error-codes.ts`와 본 표를 함께 유지한다.

## 2. Prefix(앞 2자리) 할당

| Prefix | HTTP (대표) | 용도 |
|--------|-------------|------|
| `40` | 400 | 잘못된 요청, 파라미터·컨텍스트·검증 |
| `41` | 401 | 인증 필요·세션 만료 (예약) |
| `43` | 403 | 권한 없음 (예약) |
| `44` | 404 | 리소스 없음 |
| `49` | 409 | 상태 충돌·중복 (예약) |
| `50` | 500 | 서버 내부 오류 |

신규 코드는 **같은 유형이면 prefix를 재사용**하고, 뒤 6자리만 미사용 번호로 부여한다.

## 3. 코드 목록

### `40` — 요청·검증·컨텍스트

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `40000001` | 회사 컨텍스트가 필요합니다. | 400 | (예약·레거시) 세션 미들웨어는 `41` 사용 |
| `40000002` | 회사 컨텍스트가 없습니다. | 400 | 컨트롤러 방어 (이중 확인) |
| `40000003` | 목록 컬럼 요청 본문 형식이 올바르지 않습니다. | 400 | `PUT /api/v1/company/list-columns` |
| `40000004` | 목록 컬럼에 고정 필드를 포함할 수 없습니다. | 400 | `PUT …/list-columns` (`id` 등) |
| `40000005` | 정의되지 않은 fieldKey입니다. | 400 | `PUT …/list-columns` |
| `40000006` | fieldKey가 중복되었습니다. | 400 | `PUT …/list-columns` |
| `40000007` | 목록 컬럼 개수가 허용 상한을 초과했습니다. | 400 | `PUT …/list-columns` |
| `40000008` | 회사 정책 요청 본문 형식이 올바르지 않습니다. | 400 | `PATCH /api/v1/admin/companies/:companyId/policy` |
| `40000009` | 로그인 요청 본문 형식이 올바르지 않습니다. | 400 | `POST /api/v1/auth/login` |
| `40000010` | 비밀번호 변경 요청 본문 형식이 올바르지 않습니다. | 400 | `PATCH /api/v1/auth/password` |
| `40000011` | 새 비밀번호와 확인 비밀번호가 일치하지 않습니다. | 400 | `PATCH /api/v1/auth/password` |
| `40000012` | 새 비밀번호는 8자 이상, 영문·숫자·특수문자를 모두 포함해야 합니다. | 400 | `PATCH /api/v1/auth/password` |
| `40000013` | 새 비밀번호는 현재 비밀번호와 달라야 합니다. | 400 | `PATCH /api/v1/auth/password` |
| `40000014` | 고객 목록 정렬 파라미터가 올바르지 않습니다. | 400 | `GET /api/v1/customers` |
| `40000015` | 고객 목록 필터 파라미터가 올바르지 않습니다. | 400 | `GET /api/v1/customers` |
| `40000016` | 동일 fieldKey에 대한 filter가 중복되었습니다. | 400 | `GET /api/v1/customers` |
| `40000017` | 고객 요청 본문 형식이 올바르지 않습니다. | 400 | `POST`·`PATCH /api/v1/customers` |
| `40000018` | 정의되지 않은 고객 fieldKey입니다. | 400 | `POST`·`PATCH /api/v1/customers` |
| `40000019` | 고객 필드 값이 올바르지 않습니다. | 400 | `POST`·`PATCH /api/v1/customers` |
| `40000020` | 필수 고객 필드가 누락되었거나 비어 있습니다. | 400 | `POST`·`PATCH /api/v1/customers` |
| `40000021` | 고객 본문에 포함할 수 없는 fieldKey입니다. | 400 | `POST`·`PATCH /api/v1/customers` (`id` 등) |
| `40000022` | 고객 삭제 요청 본문 형식이 올바르지 않습니다. | 400 | `DELETE /api/v1/customers` |
| `40000023` | 삭제할 고객 id가 없습니다. | 400 | `DELETE /api/v1/customers` (빈·공백만) |
| `40000024` | 한 번에 삭제할 수 있는 고객 수를 초과했습니다. | 400 | `DELETE /api/v1/customers` (상한 100) |

### `41` — 인증

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `41000001` | 이메일 또는 비밀번호가 올바르지 않습니다. | 401 | `POST /api/v1/auth/login` |
| `41000002` | 소속된 회사가 없어 로그인할 수 없습니다. | 401 | `POST /api/v1/auth/login` |
| `41000003` | 로그인이 필요합니다. | 401 | 세션 쿠키 없음 (`sessionContext`) |
| `41000004` | 세션이 만료되었거나 유효하지 않습니다. | 401 | 만료·위조 토큰, `GET /auth/me` 등 |
| `41000005` | 현재 비밀번호가 올바르지 않습니다. | 401 | `PATCH /api/v1/auth/password` |

### `43` — 권한 없음

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `43000001` | 회사 관리자만 이 작업을 수행할 수 있습니다. | 403 | `PUT /api/v1/company/list-columns` (`MEMBER` 등) |

### `44` — 리소스 없음

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `44000001` | 회사를 찾을 수 없습니다. | 404 | 고객 목록 등 `companyId` 무효 |
| `44000002` | 고객을 찾을 수 없습니다. | 404 | `GET`·`PATCH /api/v1/customers/:id` |

### `49` — 충돌·중복

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `49000001` | 이미 사용 중인 고객 식별값입니다. | 409 | `POST`·`PATCH /api/v1/customers` (`companyId`+`externalId` 유일) |

### `50` — 서버 오류

| 코드 | message | HTTP | 비고 |
|------|---------|------|------|
| `50000001` | 요청 처리 중 오류가 발생했습니다. | 500 | 공통 (예약) |
| `50000002` | 고객 목록 조회에 실패했습니다. | 500 | `GET /api/v1/customers` |
| `50000003` | 목록 컬럼 조회에 실패했습니다. | 500 | `GET /api/v1/company/list-columns` |
| `50000004` | 목록 컬럼 저장에 실패했습니다. | 500 | `PUT /api/v1/company/list-columns` |
| `50000005` | 회사 정책 저장에 실패했습니다. | 500 | `PATCH /api/v1/admin/companies/:companyId/policy` |
| `50000006` | 로그인 처리에 실패했습니다. | 500 | `POST /api/v1/auth/login` |
| `50000007` | 내 정보 조회에 실패했습니다. | 500 | `GET /api/v1/auth/me` |
| `50000008` | 비밀번호 변경에 실패했습니다. | 500 | `PATCH /api/v1/auth/password` |
| `50000009` | 고객 상세 조회에 실패했습니다. | 500 | `GET /api/v1/customers/:id` |
| `50000010` | 고객 등록에 실패했습니다. | 500 | `POST /api/v1/customers` |
| `50000011` | 고객 수정에 실패했습니다. | 500 | `PATCH /api/v1/customers/:id` |
| `50000012` | 고객 삭제에 실패했습니다. | 500 | `DELETE /api/v1/customers` |

## 4. 갱신 절차

1. 본 문서 표에 코드·message 추가
2. `server/src/lib/api-error-codes.ts`에 동일 항목 반영
3. `sendApiError` / `ApiError`로만 클라이언트에 노출 (임의 문자열 코드 금지)
4. 구현 엔드포인트·쿼리 목록: [api-implemented.md](./api-implemented.md)
5. 신규 API 전체 작업 흐름: `.cursor/skills/easmo-api-addition/SKILL.md`