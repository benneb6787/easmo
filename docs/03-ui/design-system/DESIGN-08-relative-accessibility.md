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

### Desktop
- Header 고정
- Sidebar 표시
- Main Content 영역 확장
- 테이블 기본 레이아웃 사용

### Tablet
- Sidebar 축소 또는 접기
- 콘텐츠 여백 축소
- 테이블 가로 스크롤 허용

### Mobile
- Sidebar Drawer 방식 검토
- 카드형 목록 전환
- 입력 폼 세로 배치
- 주요 액션 접근성 확보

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
