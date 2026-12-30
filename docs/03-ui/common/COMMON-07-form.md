# COMMON-07. 폼 (Form)

## 1. 화면 개요

| 구분 | 상세 내용 |
|---|---|
| 화면 ID | COMMON-07 |
| 화면명 | 폼 |
| 화면 목적 | 데이터 등록 및 수정에 사용하는 공통 입력 UI 정의 |
| 적용 위치 | 고객, 계정, 세그먼트, 캠페인 및 회사 설정 화면 |
| Web 구현 | [web-components.md](../reference/web-components.md) §5–§7 |

## 2. Wireframe

콘텐츠 열 기준 ([COMMON-01](./COMMON-01-layout.md)).

```text
┌──────────────────────────────────────────────────────────────┐
│  기본 정보                                                   │
│  사용자명 *  [________________________]                      │
│  역할        [선택 ▼]                                        │
│                                         [취소] [저장]        │
└──────────────────────────────────────────────────────────────┘
```

## 3. 화면 구성 (Web 매핑)

### 3.1 텍스트 입력

| 용도 | 컴포넌트 |
|------|----------|
| 일반·이메일·비밀번호·검색 등 | `TextBox` (`type` prop) |
| 숫자 | `NumberText` |
| 여러 줄 | `TextArea` |
| 라벨 + 필수 표시 | `FieldText`, `FieldNumberText`, `FieldTextArea` |

### 3.2 선택

| 용도 | 컴포넌트 |
|------|----------|
| 단일 선택 (Select) | `Combo` / `FieldCombo` |
| 라디오 목록 | `RadioGroup` — `items: { code, value }[]` |
| 단일 체크 | `Check` |
| 다중 체크 | `CheckGroup` |

### 3.3 필드 껍데기

`Field.tsx` — `label`, `controlId`, `required` (`*` + `sr-only (필수)`), `direction` `vertical` \| `horizontal`.

### 3.4 하단 액션

[DS-06](../design-system/DESIGN-06-button-interaction.md) — 취소 `variant="outline" intent="secondary"`, 저장 `Button` 기본(`solid`+`primary`).

### 3.5 미구현

- 파일 첨부, `invalid` / `message` on Field, 통합 `FieldError`
- RHF 연동

## 4–7. (정책)

검색·저장·상태·권한 등 기획 정책은 기존과 동일. 오류는 필드 하단, 저장 중복 방지, 역할별 입력 제어.

## 8. 유효성 오류 — 목표

| 대상 | 목표 |
|------|------|
| 컨트롤 | `aria-invalid`, `border-input-invalid` |
| 메시지 | `role="alert"`, `aria-describedby` |

**현재:** Themes 필드 + `Field`에 `invalid` 미연결. 수동으로 메시지 DOM 추가 가능.

## 9. Read Only — 목표

disabled vs readOnly 시각 구분 — `input-styles.ts` 도입 시 [DS-07](../design-system/DESIGN-07-component-styles.md) §3.

## 10. 선택 필드

- `ComboItem.code` / `.value` — 값 / 표시문구
- 프로덕션: `value` + `onValueChange` (Radix `Select.Root` controlled)
- 프로토타입: `defaultCode` / `defaultCodes` 허용 중

## 11. 모달 폼

입력이 필요한 모달: `Dialog` + `content` 슬롯에 `FieldTextArea` 등. 확인만: `AlertDialog`. [COMMON-05](./COMMON-05-modal.md)