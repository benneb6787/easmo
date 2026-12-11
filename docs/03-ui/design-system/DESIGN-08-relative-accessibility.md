# DS-08. Responsive & Accessibility

## 1. 개요

| 구분 | 상세 내용 |
|---|---|
| 문서 ID | DS-08 |
| 문서명 | Responsive & Accessibility |
| 목적 | 다양한 화면 크기 및 접근성 대응 기준 정의 |

## 2. Responsive Breakpoints

| 구분 | 화면 너비 | 기준 |
|---|---:|---|
| Mobile | 0~767px | 모바일 |
| Tablet | 768~1023px | 태블릿 |
| Desktop | 1024px 이상 | 데스크톱 |

## 3. Responsive 정책

레이아웃 상세: [COMMON-01](../common/COMMON-01-layout.md), [COMMON-03](../common/COMMON-03-sidebar.md).

### Desktop (1024px 이상)
- 좌측 **확장 사이드바**(256px): 로고·라벨 메뉴·하단 프로필 버튼
- 우측 콘텐츠 열: 상단 Breadcrumb, 화면 본문
- 테이블 기본 레이아웃

### Tablet (768px ~ 1023px)
- 좌측 **아이콘 레일**(56px); 메뉴 라벨은 Desktop과 동일 breakpoint(`lg`)에서 복원
- 프로필 팝오버는 사이드바 하단 기준 **위쪽** 열림
- 콘텐츠 여백·테이블 가로 스크롤 허용

### Mobile (0 ~ 767px)
- 상단 **MobileHeader**(햄버거 + 프로필)
- 사이드바는 **전체 화면 Drawer**; 열림 시 배경 `inert`
- 메뉴·Breadcrumb·폼은 세로 배치; 목록은 카드형 전환 검토
- `md` 이상으로 리사이즈 시 Drawer 자동 닫힘

## 4. Accessibility

### 키보드 접근성
- Tab 키로 이동 가능
- Enter / Space로 주요 액션 실행
- Focus 상태 표시

### 색상 접근성
- 색상만으로 상태 구분 금지
- 텍스트 및 아이콘 병행
- 충분한 명도 대비 확보

### 입력 접근성
- 모든 입력 필드에 Label 제공
- 오류 메시지 명확하게 표시
- 필수 입력 여부 명확하게 표시

### 이미지 및 아이콘
- 의미 있는 이미지에 대체 텍스트 제공
- 아이콘 버튼에 접근 가능한 이름 제공

## 5. 적용 정책

- MVP는 Desktop First로 설계
- 주요 기능은 태블릿 환경에서도 사용 가능하도록 고려
- 모바일 전용 최적화는 향후 확장 가능
- 키보드 접근성과 색상 대비는 초기 구현부터 고려
