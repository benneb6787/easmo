# COMMON-03. 사이드바 (Sidebar)

## 1. 화면 개요

| 구분 | 상세 내용 |
|---|---|
| 화면 ID | COMMON-03 |
| 화면명 | 사이드바 |
| 화면 목적 | 서비스 메뉴 이동, 브랜드(로고), 프로필 진입 |
| 적용 위치 | Tablet/Desktop 좌측 고정; Mobile은 Drawer |
| 접근 권한 | 로그인한 사용자 |

반응형 치수: [DS-04](../design-system/DESIGN-04-spacing-layout.md). 전체 레이아웃: [COMMON-01](./COMMON-01-layout.md).

## 2. Wireframe

### 2.1 Desktop — 확장 사이드바 (`lg` 이상, 256px)

```text
┌──────────────────────────┐
│ [Logo] EASMO             │
├──────────────────────────┤
│  그룹 제목 (선택)        │
│  ◇ 고객 관리             │
│  ◇ 세그먼트 관리           │
│  ◇ 캠페인 관리           │
│  ◇ 캠페인 승인       (3) │
│  ──────────────────────  │
│  ◇ 인사이트 대시보드     │
├──────────────────────────┤
│ [👤] Company A           │
│      홍길동           ▼  │
└──────────────────────────┘
```

### 2.2 Tablet — 아이콘 레일 (`md` ~ `lg` 미만, 56px)

```text
┌────┐
│Logo│
├────┤
│ ◇  │  ← 아이콘만, 라벨은 접근성용 sr-only
│ ◇  │
│ …  │
├────┤
│ 👤 │
└────┘
```

### 2.3 Mobile — Drawer (전체 너비)

`MobileDrawer` + `SidebarNav` `variant="full"`: 그룹 제목·메뉴 라벨 전체 표시, 상단 닫기(X).

메뉴 역할별 구성 예시는 기존과 동일(일반 사용자 / 회사 관리자 / 시스템 관리자).

## 3. 화면 구성

### 3.1 상단 (브랜드)

- 로고 이미지, Desktop에서 서비스명 **EASMO**
- 로고 클릭 → `/home`

### 3.2 메뉴 영역 (`SidebarNav`)

- 역할에 따른 메뉴 구성
- 메뉴 아이콘 + 메뉴명 (Tablet 레일에서는 아이콘 중심)
- `aria-current="page"` 로 활성 메뉴 표시
- 메뉴 그룹 제목·구분선(`hr`)

### 3.3 승인 대기 Badge

- 캠페인 승인 메뉴에 표시
- 승인자에게 처리 가능한 대기 건수; 0건이면 숨김
- 승인·반려 후 숫자 갱신

### 3.4 프로필 (`ProfileMenu`)

| 요소 | 설명 |
|---|---|
| 트리거 | 버튼: 원형 아바타(이름 첫 글자), `aria-expanded` / `aria-haspopup="menu"` |
| Desktop (`lg`) | 회사(워크스페이스)명, 사용자명, Chevron을 버튼에 표시 |
| Tablet 레일 / Mobile 헤더 | 아바타만 표시; 회사·이름은 팝오버 상단(`lg:hidden` 블록) |
| 팝오버 | 개인정보 관리, 비밀번호 변경, 구분선, 로그아웃(폼 submit) |
| 위치 | Sidebar 하단 고정; 팝오버는 `md+` 사이드바에서 **위쪽**(`bottom-full`), Mobile 헤더에서는 **아래쪽** |
| 닫힘 | 경로 변경, 바깥 클릭, Escape, resize |

### 3.5 메뉴 그룹

- 업무 메뉴
- 구분선
- Dashboard 메뉴

## 4. 사용자 액션

| 액션 | 동작 |
|---|---|
| 메뉴 클릭 | 해당 메뉴 기본 화면 이동 |
| Mobile Drawer에서 메뉴 클릭 | 이동 후 Drawer 닫힘 |
| 활성 메뉴 확인 | 배경 강조(`sidebar-accent`) |
| 프로필 버튼 | 계정 선택 UI 토글 |
| 승인 Badge 확인 | 처리 대기 건수 확인 |

## 5. 유효성 검사

- 사용자 역할·메뉴 접근 권한
- 회사별 메뉴 사용 가능 여부
- 승인 권한

## 6. UI 상태

- Initial: 권한별 메뉴 표시
- Active: 현재 경로 메뉴 강조
- Hover: 메뉴·프로필 버튼 호버
- Badge: 승인 대기 건수
- Collapsed (Tablet): 아이콘 레일
- Expanded (Desktop): 라벨 포함 256px
- Profile Open: 팝오버 표시

## 7. 예외 처리 및 정책

- Mobile: 고정 사이드바 숨김(`hidden`), `md:flex` 로 레일/확장 표시
- 여러 역할 권한 합산·중복 메뉴 제거
- 승인 권한 없으면 승인 메뉴 미노출
- 메뉴 숨김과 별도로 서버 접근 검증
- MVP 이후 사이드바 수동 접기 등은 [wireframe-open-questions](../reference/wireframe-open-questions.md)가 아닌 본 문서·DS-08 확장으로 관리