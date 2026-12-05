# 환경 설정

확정 기술·버전: [README.md](../README.md).

## server

- `DATABASE_URL` — PostgreSQL 연결 (Prisma 7 + adapter-pg)
- 기타 키는 구현 단계에서 `.env.example`에 정의

## web

- API 베이스 URL 환경 변수 (이름은 `web` 구현 시 `.env.example`에 명시)

포트·호스트는 로컬 환경에 따르며 문서에 고정값을 두지 않는다. 실행 절차: [development-guide.md](./development-guide.md) §3.