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

## 구현

구체적 세션·토큰 방식은 PROJECT_SPEC §15.5 미확정 — 구현 시 본 절(정책)을 만족할 것.