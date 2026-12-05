# 코드베이스 베이스라인 (스캐폴드)

- 문서 ID: `APP-BASELINE`
- 버전: 0.1
- 목적: 상세 설계 문서와 **현재 저장소**의 차이를 한눈에 파악

## 요약

| 영역 | 상태 |
|------|------|
| EASMO 도메인 (고객·고객군·캠페인 등) | 미구현 |
| `web` UI (사이드바·도메인 페이지) | 미구현 (create-next-app 기본 홈만) |
| `server` REST `/api/v1` | 미구현 |
| PostgreSQL + Prisma 7 연동 | 구현됨 (샘플 모델만) |

## web/

```
web/
  app/
    layout.tsx
    page.tsx          # Next.js 기본 템플릿
  package.json        # Next 16.5, React 19, Tailwind 4
```

## server/

```
server/
  src/
    index.ts          # Express 앱, 샘플 라우트
    lib/prisma.ts     # PrismaClient + adapter-pg
    generated/prisma/ # prisma generate 출력
  prisma/
    schema.prisma     # Book, Review (학습용)
    migrations/0_init/
  prisma7.config.ts
  package.json
```

### 현재 HTTP 엔드포인트 (임시)

| 메서드 | 경로 | 용도 |
|--------|------|------|
| GET | `/` | 서버 동작 확인 |
| GET | `/db-check` | DB 연결 확인 |
| GET | `/books`, `/books_` | Prisma 샘플 조회 |

목표 API는 [api-spec.md](../02-design/api-spec.md)의 `/api/v1/*`이다.

## 설계 문서 대비 구현 체크리스트 (착수용)

- [ ] `server`: EASMO `schema.prisma` 및 마이그레이션 (샘플 `Book`/`Review` 대체)
- [ ] `server`: `/api/v1` 라우터, Controller / Service / Repository 계층
- [ ] `server`: 인증·테넌트·역할 미들웨어
- [ ] `web`: 인증·앱 셸(사이드바)·역할별 메뉴
- [ ] `web`: [information-architecture.md](../01-planning/information-architecture.md) 라우트 구현
- [ ] `web` ↔ `server`: API 클라이언트 (환경 변수로 베이스 URL 설정)

## 관련 문서

- [development-guide.md](../04-development/development-guide.md)
- [database-schema.md](../02-design/database-schema.md)