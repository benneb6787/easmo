# 프로젝트 구조

```text
easmo/
  PROJECT_SPEC.md
  docs/
  web/                 # Next.js 16 App Router
  server/              # Express 5 + Prisma 7
```

## web (목표)

`app/(auth)`, `app/(main)`, `app/(admin)`, `components/{ui,layout,constants}`, `lib/api`, `proxy.ts` (세션 쿠키 낙관적 라우팅; 본 검증은 `(main)/layout`·`GET /auth/me`)

현재 `components` 목록: [web-components.md](../03-ui/reference/web-components.md)

## server (목표)

`src/routes`, `controllers`, `services`, `repositories`, `middlewares`, `lib/prisma.ts`, `prisma/schema.prisma`

현재 스캐폴드: [codebase-baseline.md](../appendix/codebase-baseline.md).