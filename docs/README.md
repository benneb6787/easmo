# EASMO 프로젝트 문서

- 문서 세트 버전: **0.3**
- 기준 기획: [PROJECT_SPEC.md](../PROJECT_SPEC.md) v0.1
- UI 구조·인벤토리: [03-ui/README.md](./03-ui/README.md)

## 디렉터리 구조

```text
docs/
  README.md                 # 본 파일
  00-overview/              # 개요·범위·용어
  01-planning/              # 요구사항·IA·플로우·승인
  02-design/                # 도메인·ERD·DB·API
  03-ui/                    # 공통 UI·화면별·DS·reference(미확정 검토)
  04-development/           # 개발 가이드
  05-operations/            # 운영(일부 미작성)
  appendix/                 # 추적 매트릭스·코드베이스 베이스라인
```

## 폴더별 README

| 폴더 | 링크 |
|------|------|
| 00-overview | [README](./00-overview/README.md) |
| 01-planning | [README](./01-planning/README.md) |
| 02-design | [README](./02-design/README.md) |
| 03-ui | [README](./03-ui/README.md) (화면 인벤토리) |
| 04-development | [README](./04-development/README.md) |
| 05-operations | [README](./05-operations/README.md) |
| appendix | [traceability](./appendix/traceability-matrix.md), [baseline](./appendix/codebase-baseline.md) |

## 권장 열람 순서

1. [00-overview/project-overview.md](./00-overview/project-overview.md) → [scope-and-roadmap.md](./00-overview/scope-and-roadmap.md)
2. [01-planning/requirements.md](./01-planning/requirements.md) → [information-architecture.md](./01-planning/information-architecture.md) → [campaign-state-and-approval.md](./01-planning/campaign-state-and-approval.md)
3. [02-design/domain-model.md](./02-design/domain-model.md) → [database-schema.md](./02-design/database-schema.md) → [api-spec.md](./02-design/api-spec.md)
4. [01-planning/user-flow.md](./01-planning/user-flow.md) → [03-ui/](./03-ui/README.md) → [design-system/](./03-ui/design-system/README.md)
5. Wireframe **미확정** 검토: [03-ui/reference/wireframe-open-questions.md](./03-ui/reference/wireframe-open-questions.md) ([page.md](../page.md))
6. [04-development/development-guide.md](./04-development/development-guide.md)

## 문서 갱신 원칙

1. 정책 변경 → `PROJECT_SPEC.md` 먼저
2. 상세 문서·UI 화면 파일 동기화
3. 미확정(SPEC §15)은 docs에 임의 반영하지 않음
4. UI Wireframe 검토 메모는 [03-ui/reference](./03-ui/reference/)에 두고, 확정 시 SPEC·UI 문서에만 반영

## 확정 기술 스택 (버전)

런타임 설정(포트, URL 등)은 문서에 고정하지 않는다.

### web

Next.js 16.5.0 · React 19.3.1 · Tailwind CSS 4.3.3 · TypeScript ^5

### server

Express ^5.3.0 · Prisma ^7.10.1 · PostgreSQL (`pg`, `@prisma/adapter-pg`) · TypeScript ^7.0.2

용어·enum: [00-overview/terminology.md](./00-overview/terminology.md)

## 구현 상태

EASMO 도메인 미구현 — [appendix/codebase-baseline.md](./appendix/codebase-baseline.md)

## 레거시 파일

루트의 `01-functional-requirements.md` 등 **플랫 명명 문서는 제거**되었으며, 위 폴더 구조로 이전되었다.