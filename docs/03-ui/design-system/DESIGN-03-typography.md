# DS-03. Typography

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-03 |
| 문서명 | Typography |
| 목적 | 텍스트 크기, 굵기 및 행간 규칙 정의 |

## 2. Font Family

- 기본 폰트: **Pretendard**
- 한글 및 영문 혼합 텍스트 지원
- 폰트 로딩 실패 시 `sans-serif` fallback

**Web:** `web/app/globals.css` 상단 `@import "pretendard/dist/web/static/pretendard.css"`, `@theme inline`의 `--font-sans: "Pretendard", sans-serif`, `@layer base`에서 `html { @apply font-sans; }`.

## 3. Font Size

| Token | 크기 | 용도 |
|---|---:|---|
| text-xs | 12px | 보조 정보, Caption |
| text-sm | 14px | 테이블, 보조 텍스트 |
| text-base | 16px | 기본 본문 |
| text-lg | 18px | 강조 본문 |
| text-xl | 20px | 소제목 |
| text-2xl | 24px | 페이지 제목 |
| text-3xl | 30px | Dashboard 주요 수치 |

## 4. Font Weight

| Token | 굵기 | 용도 |
|---|---:|---|
| regular | 400 | 일반 본문 |
| medium | 500 | 강조 텍스트 |
| semibold | 600 | 소제목 및 버튼 |
| bold | 700 | 주요 제목 |

## 5. Line Height

| Token | 값 | 용도 |
|---|---:|---|
| tight | 1.25 | 큰 제목 |
| normal | 1.5 | 일반 본문 |
| relaxed | 1.75 | 긴 설명 |

## 6. 적용 정책

- 화면 제목은 24px 기준
- 일반 본문은 14~16px 기준
- 테이블은 14px 기준
- 보조 설명은 12~14px 기준
- 동일한 위계의 텍스트는 동일한 스타일 사용
- 텍스트 크기와 굵기를 함께 활용하여 정보 위계 표현
