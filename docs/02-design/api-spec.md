# API 명세

- 문서 ID: `DOC-06-API`
- 버전: 0.1
- 런타임: `server` (Express 5)
- 관련: [database-schema.md](./database-schema.md), [../01-planning/campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md)

> **현재 구현**: `GET /`, `/db-check`, 샘플 `/books*` 만 존재. 본 명세는 **`/api/v1`** 목표 API이다.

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
    "code": "VALIDATION_ERROR",
    "message": "설명",
    "details": []
  }
}
```

HTTP 상태: `400` 검증, `401` 미인증, `403` 권한, `404` 없음, `409` 상태 충돌(중복 승인 요청 등), `500` 서버.

### 1.4 페이지네이션

쿼리: `page`, `pageSize` (기본 20, 최대 100). 목록 `meta.total` 포함.

## 2. 인증 `API-AUTH`

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/v1/auth/login` | 로그인 |
| POST | `/api/v1/auth/logout` | 로그아웃 |
| GET | `/api/v1/auth/me` | 내 정보·역할·권한·회사 목록 |
| POST | `/api/v1/auth/switch-company` | 활성 회사 전환 (복수 소속 시) |

## 3. 고객 `API-CRM`

권한: 조회 `MEMBER|COMPANY_ADMIN`, 변경 `COMPANY_ADMIN`.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/customers` | 목록·검색·필터·정렬 |
| POST | `/api/v1/customers` | 등록 |
| GET | `/api/v1/customers/:id` | 상세 (속성·동의·이력) |
| PATCH | `/api/v1/customers/:id` | 수정 |
| DELETE | `/api/v1/customers/:id` | 논리 삭제 |
| GET | `/api/v1/company/list-columns` | 목록 컬럼 설정 조회 |
| PUT | `/api/v1/company/list-columns` | 목록 컬럼 설정 저장 |

### 가져오기

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/v1/customers/import/jobs` | 파일 업로드·작업 생성 |
| GET | `/api/v1/customers/import/jobs/:jobId` | 작업 상태 |
| POST | `/api/v1/customers/import/jobs/:jobId/mapping` | 컬럼·동의 매핑 저장 |
| POST | `/api/v1/customers/import/jobs/:jobId/preview` | 미리보기 |
| POST | `/api/v1/customers/import/jobs/:jobId/execute` | 실행 |
| GET | `/api/v1/customers/import/jobs/:jobId/rows` | 행별 결과 |

## 4. 고객군 `API-SEG`

권한: `MEMBER` (해당 회사).

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/segments` | 목록 |
| POST | `/api/v1/segments` | 생성 (조건 + 멤버 저장) |
| POST | `/api/v1/segments/preview` | 조건만 미리보기 (저장 없음) |
| GET | `/api/v1/segments/:id` | 상세 |
| PATCH | `/api/v1/segments/:id` | 수정 (멤버 재고정) |
| DELETE | `/api/v1/segments/:id` | 삭제 |
| GET | `/api/v1/segments/:id/members` | 멤버 페이지 목록 |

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
| GET | `/api/v1/company/policy` | `COMPANY_ADMIN` | 회사 정책 |
| PATCH | `/api/v1/company/policy` | `COMPANY_ADMIN` | 승인 on/off, 식별 필드, import 정책 |

## 9. 시스템 관리 `API-SYS`

권한: `SYSTEM_ADMIN`.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/v1/admin/companies` | 회사 목록 |
| POST | `/api/v1/admin/companies` | 회사 생성 |
| GET/PATCH | `/api/v1/admin/companies/:id` | 상세·수정 |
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