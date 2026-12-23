# 환경 설정

확정 기술·버전: [README.md](../README.md).

## server

- `DATABASE_URL` — PostgreSQL 연결 (Prisma 7 + adapter-pg)
- `SESSION_SECRET` — 세션·토큰 관련 시크릿
- `CORS_ORIGIN` — (선택) 웹 앱 오리진. 미설정 시 `http://localhost:3000`
- `SESSION_TTL_MS` — (선택) 일반 로그인 세션 TTL, **밀리초**. 미설정 시 `86400000` (24시간)
- `SESSION_REMEMBER_TTL_MS` — (선택) remember 로그인 세션 TTL, **밀리초**. 미설정 시 `2592000000` (30일)
- 템플릿: `server/.env.example`

## web

- API 베이스 URL 환경 변수 (이름은 `web` 구현 시 `.env.example`에 명시)

포트·호스트는 로컬 환경에 따르며 문서에 고정값을 두지 않는다. 실행 절차: [development-guide.md](./development-guide.md) §3.