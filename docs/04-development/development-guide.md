# 개발 환경 및 구현 가이드

- 문서 ID: `DOC-09-DEV`
- 버전: 0.1
- 관련: [README.md](./README.md), [../02-design/database-schema.md](../02-design/database-schema.md), [../02-design/api-spec.md](../02-design/api-spec.md)

## 1. 저장소 구조

```text
easmo/
  PROJECT_SPEC.md      # 기준 기획
  docs/                # 상세 설계 (본 문서 세트)
  web/                 # Next.js 프론트엔드
  server/              # Express API + Prisma
```

**구현 상태**: 두 패키지 모두 **초기 스캐폴드만** 존재. EASMO 기능은 [appendix/codebase-baseline.md](../appendix/codebase-baseline.md) 체크리스트대로 추가한다.

## 2. 확정 기술 스택

[../README.md](../README.md) 「확정 기술 스택」과 동일. 요약:

- **web**: Next.js 16.5, React 19, Tailwind CSS 4, TypeScript 5
- **server**: Express 5, Prisma 7, PostgreSQL (`pg` + `@prisma/adapter-pg`), TypeScript 7, tsx

설정값(포트, DB URL, API URL 등)은 환경 변수로 두며 **문서에 고정하지 않는다**.

## 3. 로컬 개발

### 3.1 사전 요구

- Node.js (로컬 설치 버전)
- PostgreSQL 인스턴스

### 3.2 server

```bash
cd server
# DATABASE_URL 등 환경 변수 설정 (.env)
npm install
npx prisma migrate dev    # EASMO 스키마 적용 후
npx prisma generate
npm run dev
```

- 진입: `src/index.ts`
- Prisma 설정: `prisma7.config.ts`, 스키마 `prisma/schema.prisma`
- 클라이언트: `src/lib/prisma.ts` → `src/generated/prisma`

현재 샘플 `Book`/`Review`는 EASMO 마이그레이션 시 제거한다 ([database-schema](../02-design/database-schema.md) §5).

### 3.3 web

```bash
cd web
npm install
npm run dev
```

- App Router: `app/`
- API 호출 베이스 URL은 환경 변수로 `server` 주소 지정

### 3.4 연동

- `web` → `server` `/api/v1` HTTP JSON
- `server`에 `cors` 패키지가 포함되어 있음; 브라우저 직호출 시 origin 허용 설정 필요
- 대안: Next.js `rewrites`로 동일 origin 프록시 (팀 선택)

## 4. server 목표 아키텍처

[.cursor/rules/backend.mdc](../.cursor/rules/backend.mdc) 준수:

| 계층 | 책임 |
|------|------|
| `routes` | HTTP 메서드·경로, 미들웨어 체인 |
| `controllers` | 요청 파싱·응답 상태 |
| `services` | 비즈니스 규칙 (승인 가드, 가져오기, Mock 실행) |
| `repositories` | Prisma 호출 |

**미들웨어 (신규 구현)**

- `auth`: 사용자 식별
- `tenant`: `companyId` 확정·주입
- `requireRole` / `requirePermission`

목표 마운트:

```typescript
app.use("/api/v1", v1Router);
```

## 5. web 목표 아키텍처

[.cursor/rules/frontend.mdc](../.cursor/rules/frontend.mdc) 준수:

```text
web/app/
  (auth)/login/
  (main)/layout.tsx         # MainLayout: Sidebar + 콘텐츠 열 (Breadcrumb는 화면별)
  (app)/customers/...
  (app)/segments/...
  (app)/campaigns/...
  (app)/approvals/...
  (app)/settings/...
  (app)/dashboard/...
  (admin)/layout.tsx        # 시스템 관리
  (admin)/companies/...
```

- `lib/api/`: Express fetch·parse·DTO, `lib/map/`: DTO→앱 모델, `ApiResult` 규격 — [web-api-client.md](./web-api-client.md), [web-layer-conventions.md](./web-layer-conventions.md)
- 역할별 메뉴 구성은 [information-architecture.md](../01-planning/information-architecture.md)

## 6. 데이터베이스

- PostgreSQL + Prisma 7 only ([database.mdc](../.cursor/rules/database.mdc))
- 스키마 변경 시 migration 생성; 기존 migration 임의 수정 금지
- 목표 모델: [database-schema.md](../02-design/database-schema.md)

## 7. 구현 순서 (PROJECT_SPEC §16 + 그린필드)

| 단계 | 내용 | 산출 |
|------|------|------|
| 0 | `server` `/api/v1` 골격, health | 라우터·에러 형식 |
| 1 | 인증·`CompanyUser`·테넌트 미들웨어 | `API-AUTH` |
| 2 | `web` AppShell·로그인·사이드바 | IA 골격 |
| 3 | Company·Policy·계정 | `API-ACC`, 회사 설정 화면 |
| 4 | Customer·Consent·Attribute·Import | CRM |
| 5 | Segment·CustomerGroup(캠페인 대상) | `API-SEG` |
| 6 | Campaign 기본 CRUD·상태 | [campaign-state](../01-planning/campaign-state-and-approval.md) enum |
| 7 | Approval 워크플로 | `API-APR` |
| 8 | Audience 스냅샷·Mock 이벤트 | 결과 화면 |
| 9 | Dashboard 집계 | 두 대시보드 |
| 10 | System admin·Impersonation·AuditLog | `API-SYS`, `API-AUD` |

**선행**: 캠페인·승인 enum 및 가드는 [campaign-state-and-approval.md](../01-planning/campaign-state-and-approval.md) 기준으로 서비스 레이어에 구현.

## 8. 코딩 규칙

- TypeScript strict 권장
- 멀티테넌트: repository/service 모든 쿼리에 `companyId`
- 승인·역할: UI 숨김만으로 끝내지 않고 API에서 재검증
- 불필요한 라이브러리 추가 지양 (프로젝트 규칙)

## 9. 문서 유지

- 기획 변경 → `PROJECT_SPEC.md` 먼저, 이후 `docs/` 해당 문서 갱신
- SPEC §15 미확정 항목은 docs에 넣지 않고 SPEC에서 관리 ([traceability](../appendix/traceability-matrix.md))