# PROJECT 50 | Next.js 홈페이지 프로젝트 스튜디오

현재 작업 범위와 일차별 진행 상태는 [프론트엔드 작업계획](./docs/FRONTEND_PLAN.md)에서 확인합니다.

50개 홈페이지 아이디어를 소개하고 진행 상태를 관리하는 Next.js 15 + TypeScript 사이트입니다.

## 시작하기

필요 환경: Node.js 24.x, npm 11.x (`.nvmrc` 및 `package.json` 기준)

```bash
npm ci
npm run dev
```

브라우저에서 http://localhost:3000 접속.

### 품질 검사 및 운영 실행

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

- 전체 검사는 `npm run check`로 실행합니다. 타입 검사 → 린트 → 운영 빌드 순서입니다.
- 기능 검사는 `npm test`로 별도 실행합니다. 프로젝트 번호·검색어 조합·상태 조건과 URL·메모 입력을 검증합니다.
- 린트는 경고가 있어도 실패하도록 설정했습니다.
- `npm run start`는 `npm run build`가 성공한 뒤 실행합니다.
- 의존성을 변경할 때는 `npm install`을 사용하고 `package.json`과 `package-lock.json`을 함께 저장합니다. 일반적인 재설치는 `npm ci`를 사용합니다.
- 설치에는 npm 레지스트리 네트워크 접근이 필요합니다. 로컬 캐시를 쓰려면 `npm ci --cache .npm-cache`로 실행합니다.
- 생성물인 `node_modules`, `.next`, `.npm-cache`, `*.tsbuildinfo`는 Git에서 제외합니다.
- 초기 환경 구성 및 검사 기록은 [1~2일차 작업 결과](./docs/DAY_01_02.md)를 참고하세요.

## 기능
- 50개 프로젝트 데이터, 10개 분야별 탐색
- 키워드 검색, 유형·분야·상태 필터
- 대시보드: 전체/개발 중/완료/진행률
- 프로젝트 상세: 핵심 기능·난이도·상태·GitHub URL·배포 URL·메모
- 상세 편집: 저장 시 반영, 취소·닫기·Escape 시 원본 유지, URL 오류 안내 및 메모 2,000자 제한
- 프로젝트 현황 CSV 내보내기(한글 엑셀 호환 BOM 포함)
- 12개월 5단계 로드맵
- PC·태블릿·모바일 반응형 레이아웃
- 로컬 브라우저 저장(localStorage)

## 배포
1. GitHub 저장소: https://github.com/c7609chj8-dot/web50-studio
2. 변경 소스와 잠금 파일을 저장 (`node_modules`, `.next` 업로드 금지)
3. Vercel에서 저장소 Import → Next.js 감지 → Deploy

## 중요한 제한사항
- 현재는 **프로젝트 관리·쇼케이스 MVP**입니다. 50개의 개별 홈페이지 자체를 구현한 것은 아닙니다.
- 상태·URL·메모는 브라우저 localStorage에만 저장되고 여러 기기에서 공유되지 않습니다.
- 로그인·관리자 인증·Supabase·실제 결제·외부 AI API는 연결하지 않았습니다.
- 링크는 URL 형식 검증을 통과한 주소에만 제공합니다. GitHub는 HTTPS 저장소 루트 주소, 사이트는 HTTP·HTTPS 전체 주소를 사용합니다. 주소의 실존·신뢰성·실제 배포 성공을 확인하는 기능은 없습니다. 공개 다중 사용자 서비스에는 서버 측 검증과 접근 제어가 별도로 필요합니다.
- 현재 robots 설정은 index:false입니다. 대외 공개 포트폴리오로 전환할 때 `app/layout.tsx`에서 SEO 설정을 검토하세요.
- 구글 폰트는 네트워크에서 로드되며, 로딩에 실패하면 시스템 폰트로 대체됩니다.
- 사용 중인 Next.js 버전의 지원 및 보안 업데이트는 배포 전 공식 공지를 기준으로 최신 패치 버전으로 갱신하세요.

## 단계별 발전 방향
1. 현재 MVP를 GitHub/Vercel 배포
2. 프로젝트 상세 개별 페이지(`/projects/[slug]`) 및 작품 이미지 추가
3. Supabase Auth + DB + RLS로 사용자·관리자 권한 구축
4. 프로젝트 기록 다중 기기 동기화, 파일 업로드, 관리 로그 구축
5. 50개 완성 사이트의 실제 URL/스크린샷 등록 및 공개 포트폴리오 전환

## 라이선스
학습 및 자체 프로젝트 사용을 위한 샘플 구현입니다. 배포 이미지 또는 외부 자산을 추가할 경우 라이선스를 확인하세요.
