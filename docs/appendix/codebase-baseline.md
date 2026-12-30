# 코드베이스 베이스라인 (스캐폴드)

- 문서 ID: `APP-BASELINE`
- 버전: 0.3
- 목적: 상세 설계 문서와 **현재 저장소**의 차이를 한눈에 파악

## 요약

| 영역 | 상태 |
|------|------|
| EASMO 도메인 API·DB | 미구현 |
| `web` 레이아웃 셸 | **구현** — `components/layout/*` |
| `web` UI kit | **부분 구현** — `components/ui/*` (버튼·필드·선택·다이얼로그) |
| `web` 스타일 토큰 | **구현** — `app/globals.css` |
| `web` 화면 | **시작** — `customers/`, `test/*`, 기타 라우트 스텁 |
| `server` REST `/api/v1` | 미구현 |

컴포넌트 상세: [web-components.md](../03-ui/reference/web-components.md)

## web/

```
web/
  app/
    globals.css
    (main)/
      layout.tsx          # Theme, AppSession, MainLayout
      customers/          # CRM-01 진행 중
      test/               # UI 스모크 (button, combo, dialog, …)
      home|segments|…     # 스텁 페이지
  components/
    constants/focus-styles.ts
    layout/               # 9 files — COMMON-01
    ui/                   # 16 files — Button, Field*, Combo, Dialog, …
  config/navigation.ts
  context/AppSessionProvider.tsx
  hooks/use-debounce.ts
```

## server/

Express + Prisma 7. **EASMO 스키마** (`Company`·`Customer`·`Segment`·`Campaign` 등) — 마이그레이션 `20251212195000_easmo_schema`. 학습용 `Book`/`Review`는 해당 마이그레이션에서 제거됨.

목표 API: [api-spec.md](../02-design/api-spec.md)

## 체크리스트

- [x] `web`: MainLayout·사이드바·프로필
- [x] `web`: 공통 UI 1차 (`web/components/ui`)
- [ ] `web`: Toast, Breadcrumb(화면별), Field `invalid`/`message`
- [ ] `web`: CRM 등 도메인 + API 연동
- [x] `server`: EASMO 스키마 (Prisma 마이그레이션 적용)
- [ ] `server`: `/api/v1` REST
- [ ] `server`/DB: Supabase·Data API 사용 시 테이블 **RLS·정책** 등록 — [database-schema.md](../02-design/database-schema.md) 확인사항

## 관련 문서

- [development-guide.md](../04-development/development-guide.md)
- [UI-COMPONENT-IMPROVEMENT-ROADMAP.md](../03-ui/UI-COMPONENT-IMPROVEMENT-ROADMAP.md)