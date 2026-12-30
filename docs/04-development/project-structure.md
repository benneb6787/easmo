# 프로젝트 구조

```text
easmo/
  PROJECT_SPEC.md
  docs/
  web/                 # Next.js 16 App Router
  server/              # Express 5 + Prisma 7
```

## web (목표)

| 경로 | 역할 (요약) |
|------|-------------|
| `app/(auth)`, `app/(main)`, `app/(admin)` | App Router 라우트·페이지·`_components` |
| `components/{ui,layout,constants}` | 공용 UI |
| `lib/api`, `lib/map`, `lib/auth`, `app/api` | Express·DTO parse / DTO→앱 map / 세션·로드 / 클라이언트→Route Handler `fetch` ([web-api-client.md](./web-api-client.md)) |
| `actions/` | 클라이언트 진입 Server Action (기본 mutation; 조회는 예외) |
| `types/` | 앱 모델·UI 타입·일부 조회 쿼리 (HTTP DTO는 `lib/api`, map은 `lib/map`) |
| `utils/` | 도메인 무관 순수 함수 |
| `hooks/` | React 훅 |
| `context/` | Context Provider |
| `config/` | 정적 설정 |
| `proxy.ts` | 세션 쿠키 낙관적 라우팅; 본 검증은 `(main)/layout`·`GET /auth/me` |

**레이어 배치·판단 기준:** [web-layer-conventions.md](./web-layer-conventions.md)

현재 `components` 목록: [web-components.md](../03-ui/reference/web-components.md)

## server (목표)

`src/routes`, `controllers`, `services`, `repositories`, `middlewares`, `lib/prisma.ts`, `prisma/schema.prisma`

현재 스캐폴드: [codebase-baseline.md](../appendix/codebase-baseline.md).