# 12일차: 미연결 저장소 용도·주소 점검

- 작업일: 2026-12-03
- 결론: 11일차 기준 미연결 공개 저장소 14개의 용도를 확인했다. 연결 검토 후보 3개·현재 50개 아이디어와 직접 대응 없음 3개·주소 또는 실행 확인 우선 8개로 분류했다.
- 오늘 범위는 조사와 문서화다. 사이트 연결·재배포·API 설정 변경·회원 로그인·예약·주문·개인 데이터 수정은 수행하지 않았다.
- 기존 스튜디오 연결은 6개 프로젝트·중복 제외 5개 사이트로 유지한다.

## 확인 방법

- 각 저장소의 기본 브랜치·등록 홈페이지·README를 대조했다. README가 없는 저장소는 실제 디렉터리와 공개 문서·HTML을 확인했다.
- 등록 홈페이지 12개와 추가 발견 주소 2개(안전교육 관리센터 Vercel·moa 원본 Sites)의 첫 화면을 브라우저에서 확인했다.
- Vercel에서는 연결된 팀의 프로젝트 목록과 stock-hunter-ai·ai-safety-v11·movie의 도메인·배포 이력을 읽기 전용으로 대조했다.
- 페이지 표시·문서상 기능·실제 전체 기능 검증을 구분한다. 실제 신청·매매·API·지도 검색·로그인·관리자·백업 복원은 이번 검수 대상이 아니다.

## A. 연결 검토 후보: 3개

후보는 현재 프로젝트의 기존 링크를 바로 교체해도 된다는 뜻이 아니다. 관련 작품으로 표시할지, 기존 작품의 별도 버전으로 보관할지 13일차에 정리한다.

| 저장소 | 확인한 용도·화면 | 대응 및 13일차 판단 |
|---|---|---|
| [ai-vibe-coding-course](https://github.com/c7609chj8-dot/ai-vibe-coding-course) | [운영 화면](https://ai-vibe-coding-course.vercel.app/)에서 AI 바이브 코딩 6회차 독학 교재·체크리스트·메모 안내 표시. 루트 README는 없고 index.html·curriculum.js·app.js가 존재 | 교육 분야 관련 작품 후보. 3번 온라인 아카데미의 동영상 수업·계정이 구현된 사이트로 표시하지 않음 |
| [ai-education-hub](https://github.com/c7609chj8-dot/ai-education-hub) | [운영 홈](https://ai-education-hub-ten.vercel.app/)은 ‘AI융합대학’, 6개 학과 검토용 교육과정·일정 예시·수강신청 준비 상태. README 첫 이름은 ‘에이담 AI아카데미’, 현재 siteConfig.name은 ‘AI융합대학’ | 1번과 관련된 별도 사이트 후보. 이미 연결한 ai-convergence-university의 24주 과정과 구성이 다르므로 같은 버전으로 합치거나 덮어쓰지 않음 |
| [moa-web](https://github.com/c7609chj8-dot/moa-web) | 한국안전교육 Sites 소스와 Vercel 전달 설정. 등록 Vercel 주소는 404, README의 [원본 Sites](https://korea-safety-education.c7609chj8.chatgpt.site/)는 교육일정·교육신청 메뉴가 있는 홈 표시 | 6번 기관의 별도 버전 후보. 현재 연결된 전화·방문 접수 사이트와 신청 방식이 다름. 원본 사용 여부 확인 후 별도 버전으로 구분 |

## B. 현재 50개 아이디어와 직접 대응 없음: 3개

| 저장소 | 확인한 용도·운영 화면 | 처리 |
|---|---|---|
| [diary](https://github.com/c7609chj8-dot/diary) | [카페 일기장](https://diary-ten-xi.vercel.app/) 제목과 달력·기록 버튼 표시. README는 저장소명만 제공 | 일반 일기장. 카페 업체 홈페이지나 26번 주식매매일지로 연결하지 않음 |
| [locat1](https://github.com/c7609chj8-dot/locat1) | [한입지도](https://locat1.vercel.app/) 맛집 검색 UI·반경 선택. 관찰 시 실제 지도 대신 API 키·도메인 등록을 안내하는 미리보기 표시 | 음식점 예약 사이트와 다름. 별도 맛집 검색 작품으로 보관, 실제 지도·검색 동작은 미검증 |
| [modum-site](https://github.com/c7609chj8-dot/modum-site) | [모듬](https://modum-site.vercel.app/)의 사이트 검색·5개 카테고리·25개 외부 링크 목록 표시 | 링크 디렉터리. 50번 프로젝트 관리 스튜디오·47번 커뮤니티로 임의 연결하지 않음 |

## C. 주소 또는 실행 확인 우선: 8개

이 분류는 대응 관계보다 접속·구현 확인을 먼저 해야 한다는 의미다. 연결 보류 사유를 해소해도 자동으로 50개 프로젝트에 대응하는 것은 아니다.

| 저장소 | 문서·소스에서 확인한 용도 | 운영 주소·현재 관찰 | 처리 |
|---|---|---|---|
| [stock-hunter-ai](https://github.com/c7609chj8-dot/stock-hunter-ai) | 루트에는 docs 폴더만 있고 MASTER_SPEC_V2.md 설계 문서가 있음. 주식 스캐너·매매·복기 시스템 계획 | [등록 주소](https://stock-hunter-ai.vercel.app/) 404 NOT_FOUND. Vercel 최신 production 기록은 READY | READY를 실행 가능한 앱으로 해석하지 않음. 구현 소스·배포 경로 확인 우선 |
| [movie](https://github.com/c7609chj8-dot/movie) | MOVIE BOX 영화 검색·추천 앱. README는 외부 데이터·회원·AI 등 기능과 환경 설정 설명 | [등록 주소](https://movie-lime-five.vercel.app/)에 Internal Server Error 표시. Vercel 최신 production 기록은 READY | 서버 오류 원인 확인 후 작품으로 소개. 영화 앱을 44번 온라인 매거진으로 임의 연결하지 않음 |
| [ai-safety-v11](https://github.com/c7609chj8-dot/ai-safety-v11) | 앱이 저장소 루트가 아닌 ai-safety-v11/에 있음. 내부 README는 안전교육 일정·교육자료 생성·출석·평가 관리 설명 | GitHub homepage 미등록. Vercel에서 찾은 [프로젝트 도메인](https://ai-safety-v11.vercel.app/) 404 DEPLOYMENT_NOT_FOUND, production 배포 ERROR | 중첩 경로와 빌드 로그·실제 운영 모드를 별도 점검. 12번 교안 제작소와 관련되지만 공개 서비스로 확정하지 않음 |
| [local](https://github.com/c7609chj8-dot/local) | 카카오 지도 기반 맛집 검색 앱 | [등록 주소](https://local-time-6148.vercel.app/)에서 UI는 표시되나 ‘지도 로딩 실패·SDK 로드 실패’ 안내 | 관찰한 오류만 기록. 키·도메인 설정이 원인이라고 단정하거나 설정을 변경하지 않음 |
| [search](https://github.com/c7609chj8-dot/search) | Python API·별도 프론트엔드로 실행하는 리포트 주도주 분석 도구. 문서상 데모 모드·로컬 실행 안내 | homepage 미등록. 이 작업에서 공개 운영 주소를 확보하지 못함 | 로컬 도구로 분류. 실행이나 실전 API·계정 연결 없이 소스 용도만 확인 |
| [memory-album](https://github.com/c7609chj8-dot/memory-album) | README 기준 가족 사진 앨범 프로젝트 | [등록 주소](https://memory-album-chi.vercel.app/) 404 DEPLOYMENT_NOT_FOUND | 운영 주소 확인 우선. 디자이너 포트폴리오로 추정하지 않음 |
| [korea-value-screener](https://github.com/c7609chj8-dot/korea-value-screener) | 재무 CSV 기반 주식 가치지표 분석. README는 자동 시세·전체 시장 데이터·AI 미연결 명시 | [등록 주소](https://korea-value-screener.vercel.app/) 404 DEPLOYMENT_NOT_FOUND | 운영 주소 확인 우선. 매매일지·ETF 분석기로 표시하지 않음 |
| [hyunju-brand](https://github.com/c7609chj8-dot/hyunju-brand) | README 기준 SAFEMIND 강사 브랜딩 프론트엔드 초안 | [등록 주소](https://hyunju-brand.vercel.app/) 404 DEPLOYMENT_NOT_FOUND 재확인 | 기존 사용자 지정 현주에듀랩 연결 유지. 이 초안으로 교체하지 않음 |

## 주요 판단과 다음 작업

- 14개 저장소는 14개의 새 홈페이지나 완성 작품을 의미하지 않는다. 교육 사이트의 별도 버전, 시연·미리보기, 설계 문서, 로컬 앱이 섞여 있다.
- 공개 주소 확인은 Vercel 배포 상태만으로 판정할 수 없다. READY인 stock-hunter-ai·movie에서도 실제 주소가 정상 앱을 표시하지 않았다.
- 확인한 README·소스 구조·운영 홈에서는 카페 업체와 인테리어 시공업체 홈페이지를 식별하지 못했다. 계정 밖 사이트나 확인하지 않은 파일에도 없다고 단정하지 않는다.
- 13일차: A 후보의 관련 작품·별도 버전 표시 방식 정리, 근거 있는 연결만 추가, 카페·인테리어 기존 작품/자료 확인 후 제작·개선 범위 확정.
- 기존 아이디어에 맞지 않는 작품은 별도 작품 목록을 두는 방식을 권한다. 작품을 보여주기 위해 50개 아이디어의 의미를 바꾸거나 다른 프로젝트에 억지로 연결하지 않는다.
- 오류 사이트 복구·운영 API 설정·데이터베이스·관리자 접근은 이번 조사에 포함하지 않는다. 필요 시 각각 별도 범위를 정한다.

## 검증 범위

- 읽기 전용 GitHub·Vercel 조회와 첫 화면 브라우저 확인을 수행했다. 스튜디오 앱 소스와 기존 연결·개인 기록은 변경하지 않았다.
- 코드 변경이 없는 문서 작업으로 자동 검사·빌드를 다시 실행하지 않았다. Markdown 차이와 링크·분류 합계 3+3+8=14를 확인했다.
- 사이트 기능 검수 완료, 실제 데이터의 정확성, 접수·결제·회원·AI 기능의 운영 가능 여부를 보증하지 않는다.

## 주요 출처

- [AI 안전교육 관리센터 내부 README](https://github.com/c7609chj8-dot/ai-safety-v11/blob/main/ai-safety-v11/README.md)
- [주식 스캐너 설계 문서](https://github.com/c7609chj8-dot/stock-hunter-ai/blob/main/docs/MASTER_SPEC_V2.md)
- [로컬 분석 도구 README](https://github.com/c7609chj8-dot/search/blob/main/README.md)
- [moa 소스·원본 주소 안내](https://github.com/c7609chj8-dot/moa-web/blob/main/README.md)
- [교육기관 README](https://github.com/c7609chj8-dot/ai-education-hub/blob/main/README.md) · [현재 브랜드 설정](https://github.com/c7609chj8-dot/ai-education-hub/blob/main/src/config/site.ts)
- 나머지 저장소와 관찰한 운영 주소는 위 표에 각각 연결했다. [전체 기존 사이트 목록](./EXISTING_SITES.md).
