# 인증·권한 (설계)

기준: PROJECT_SPEC §3, §14.

## 역할

`SYSTEM_ADMIN`, `COMPANY_ADMIN`, `MEMBER` — [terminology.md](../00-overview/terminology.md).

## 승인 권한

`canApproveCampaign` — 역할과 별도; API·메뉴 모두 검증.

## 테넌트

- 서버가 인증 사용자 기준으로 `companyId` 확정
- 클라이언트 `companyId` 단독 신뢰 금지
- 대리 접속: 배너, AuditLog, 테넌트 경계 유지

## 세션 (서버 저장 · MVP)

**방향:** PostgreSQL `Session` 테이블. Redis·세션 UI는 당장 범위 외. 배포는 **단일 API 서버** 전제.

### 쿠키·토큰

- 쿠키 이름: `easmo_session` (기존과 동일, `HttpOnly`, `SameSite=Lax`, 운영 `Secure`).
- 값: 로그인 시 발급하는 **난수 raw token** (예: 32바이트 → base64url). 클라이언트·DB에 의미 있는 payload 없음.
- DB에는 **`tokenHash`만** 저장 (`SHA-256(rawToken)` 등). 유출 시 재사용 어렵게.

### `Session` 테이블 (요지)

| 필드 | 용도 |
|------|------|
| `id` | PK (cuid) |
| `tokenHash` | unique, 조회 키 |
| `userId` | FK → `User` |
| `companyId`, `companyUserId` | 활성 테넌트·멤버십 (로그인 시 확정, API `req.*` 컨텍스트) |
| `expiresAt` | remember 반영 (기본 24h / remember 30d) |
| `createdAt` | 정리·추후 감사용 |

인덱스: `tokenHash` unique, `userId`, (`companyUserId` 또는 `companyId`) — **회사에서 사용자 제거 시 해당 세션 일괄 삭제**용.

### 요청 처리

1. `sessionContext`: 쿠키 → `hash` → `Session` 조회 + `expiresAt` 검사.
2. 없거나 만료 → `41000004` (`sessionInvalid`).
3. 있으면 `req.userId`, `req.companyId`, `req.companyUserId` 설정.
4. (권장) 같은 미들웨어 또는 직후에 `CompanyUser` 존재·`companyId` 일치 확인 → 소속 삭제 즉시 401.

기존 **HMAC stateless 토큰**(`session-token.ts` 서명 payload)은 전환 후 제거. 배포 시 기존 쿠키는 DB에 행이 없어 재로그인 1회.

### 로그인·로그아웃

- **로그인:** 비밀번호 검증 후 `Session` insert, 쿠키에 raw token.
- **로그아웃:** `tokenHash`로 행 삭제 + 쿠키 clear (멱등).
- **비밀번호 변경:** 해당 `userId`의 모든 `Session` 삭제 (강제 재로그인).

### 회사 관리자 · 사용자 제거 (UI 없음, 서비스만)

회사에서 멤버 삭제(또는 `CompanyUser` 삭제) API·서비스 구현 시 **같은 트랜잭션 또는 직후**:

- `DELETE FROM Session WHERE companyUserId = ?` (또는 `userId` + `companyId`).

관리 화면·「세션 목록」UI는 추후. 당장은 **삭제 로직에 revoke만 붙이면** 됨.

### 회사 삭제

`Company` CASCADE로 `CompanyUser` 삭제되는 경우, `Session.companyId` FK `onDelete: Cascade` 또는 삭제 전 `Session` 일괄 삭제.

### 정리

- 만료 행: 주기적 job (`expiresAt < now()` 삭제) 또는 로그인/조회 시 가끔 정리. 단일 서버면 cron 한 줄로 충분.

### 구현 체크리스트 (참고)

- [x] Prisma `Session` + migration
- [x] `session.repository` / `auth-session.service` (login·logout·resolve)
- [x] `sessionContext` DB 조회
- [x] 웹: `/me` 실패 시 `41000003`·`41000004`에서 로그인(`?clearSession=1`) → `clearSessionCookie` Server Action으로 쿠키 삭제
- [x] 비밀번호 변경 시 `revokeAllSessionsForUser`
- [ ] 멤버 삭제 API 연동 시 `revokeSessionsForCompanyUser`

## 구현 (기타)

세션 외 정책은 PROJECT_SPEC §3, §14. 역할·`canApproveCampaign` API 검증은 단계적으로 보강.