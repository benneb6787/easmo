# 프로젝트 구조

```text
easmo/
  PROJECT_SPEC.md
  docs/
  web/                 # Next.js 16 App Router
  server/              # Express 5 + Prisma 7
```

## web (목표)

`app/(auth)`, `app/(app)`, `app/(admin)`, `components/ui`, `lib/api`

## server (목표)

`src/routes`, `controllers`, `services`, `repositories`, `middlewares`, `lib/prisma.ts`, `prisma/schema.prisma`

현재 스캐폴드: [codebase-baseline.md](../appendix/codebase-baseline.md).