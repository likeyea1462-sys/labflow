# LABFLOW 웹 출시 및 검색 노출 개선 기말 과제 보고서

> 작성일: 2026-12-21 (KST)  
> 원칙: 본 보고서는 실제 확인한 결과와 향후 수집할 결과를 분리한다. Search Console의 1주 노출·클릭 수치는 아직 존재하지 않으므로 기재하지 않는다.

## 1. 프로젝트 개요

LABFLOW는 교수와 대학원생이 연구 프로젝트, 개인 과제, 연구노트, 일정, 장비 예약, 연구 성과를 함께 관리하는 연구실 협업 서비스다. 기존 Expo/React Native Web 앱과 Supabase 인증·데이터 저장·역할별 접근 제어는 유지하면서, 검색엔진이 자바스크립트 없이 읽을 수 있는 공개 소개 페이지와 검색 등록 기반을 추가했다.

## 2. 과제 수행 결과 요약

| 요구사항 | 상태 | 오늘 확보한 실제 결과 | 남은 작업 |
|---|---|---|---|
| 웹 빌드 오류 해결 | 완료 | `npm run build:web` 성공, `dist/` 생성 | 없음 |
| 공개 서비스 소개 페이지 | 완료 | 루트 `/`에 정적 HTML 소개 페이지 생성 | 배포 URL에서 육안 확인 |
| Search Console 인증 | 준비 완료/외부 작업 미완료 | 인증 메타태그 환경변수와 sitemap 제공 | 실제 도메인·Google 계정으로 소유권 확인 |
| 사이트맵 설정 | 파일 완료/제출 미완료 | `/sitemap.xml`, `/robots.txt` 생성 및 자동 검사 | Search Console에 sitemap URL 제출 |
| Trends 검색어 선정 | 완료 | 비교 검색어 5개와 재현 링크 선정 | Google Trends 화면 캡처·CSV 저장 |
| 최초 버전 기록 | 완료 | 2026-12-21 기준 빌드·SEO 상태 기록 | 배포 플랫폼의 최초 배포 ID는 실제 배포 후 추가 |
| 트렌드 기반 개선 | 완료 | 제목·설명·본문에 사용자 검색 의도어 반영 | 실제 Trends 수치 기반 후속 조정 가능 |
| 개선 버전 재배포 | 코드 준비 완료/외부 배포 미확인 | Vercel 설정과 재현 가능한 빌드 산출물 완성 | 호스팅 계정으로 production 배포 |
| 버전 차이 문서화 | 완료 | 아래 6절 비교표 작성 | 배포 ID/URL 추가 |
| 1주 노출 분석 2회 | 미수집 | 허위 수치 없음 | 각 배포 후 실제 7일 데이터 확보 필요 |

## 3. 실제 수행 및 검증 결과

### 3.1 기준 버전(V1) 기록

- 기록 시각: 2026-12-21 KST
- 구조: Expo Router 기반 앱, 루트 접속 시 로그인 또는 앱으로 리다이렉트
- 공개 소개 콘텐츠: 없음
- 검색용 title/description/canonical/구조화 데이터: 없음
- robots.txt/sitemap.xml: 없음
- 최초 웹 번들 명령 `npx expo export --platform web`: 성공
- TypeScript 검사: 성공
- 자동 테스트: 7개 파일, 17개 테스트 모두 성공
- 발견한 배포 장애: PowerShell 실행 정책 때문에 `npm.ps1` 실행 불가. Windows에서는 `npm.cmd`로 실행하여 해결

V1은 앱 번들 자체는 만들 수 있었지만 검색엔진에 서비스 가치를 설명하는 공개 문서와 사이트맵이 없어 검색 노출 과제에 적합하지 않았다.

### 3.2 개선 버전(V2) 검증

2026-12-21에 아래 명령을 실행해 확인했다.

```text
npm.cmd run build:web     → 성공
npm.cmd run verify:web    → Web build verified: 5 files, 4 SEO checks
npm.cmd run typecheck     → 성공
npm.cmd test              → 7 test files, 17 tests passed
```

생성·검증 파일은 `dist/index.html`, `dist/app.html`, `dist/robots.txt`, `dist/sitemap.xml`, `dist/favicon.svg`다. `index.html`은 검색봇이 자바스크립트 없이 읽는 공개 소개 페이지이고, `app.html`은 기존 LABFLOW 앱 번들 진입점이다. 내부 경로는 Vercel rewrite로 앱 진입점에 연결한다.

### 3.3 Supabase 보존

- 기존 `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_USE_MOCK` 사용 방식을 변경하지 않았다.
- service role key를 프론트엔드에 추가하지 않았다.
- 로그인, 저장소, 마이그레이션, RLS 관련 코드를 변경하지 않았다.
- 새 환경변수는 공개 사이트 URL과 Google 인증 문자열뿐이다.

## 4. Google Trends 분석 설계

### 4.1 비교 검색어

대한민국, Google 웹 검색, 최근 12개월 조건에서 다음 5개 검색어를 비교한다.

1. `연구실 관리` — 서비스 전체 범주와 직접 일치
2. `연구노트` — 핵심 기능이며 비교적 명확한 사용자 의도
3. `프로젝트 관리` — 검색 범위는 넓지만 수요 기준점 역할
4. `과제 관리` — LABFLOW의 배정·진행·검토 흐름과 일치
5. `대학원생 일정 관리` — 대상 사용자와 구체적 롱테일 의도

재현 링크: [Google Trends 5개 검색어 비교](https://trends.google.com/trends/explore?date=today%2012-m&geo=KR&q=%EC%97%B0%EA%B5%AC%EC%8B%A4%20%EA%B4%80%EB%A6%AC,%EC%97%B0%EA%B5%AC%EB%85%B8%ED%8A%B8,%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8%20%EA%B4%80%EB%A6%AC,%EA%B3%BC%EC%A0%9C%20%EA%B4%80%EB%A6%AC,%EB%8C%80%ED%95%99%EC%9B%90%EC%83%9D%20%EC%9D%BC%EC%A0%95%20%EA%B4%80%EB%A6%AC)

### 4.2 해석 원칙

Google Trends의 0~100은 절대 검색 횟수가 아니라 선택 범위 안에서 정규화된 상대 관심도다. 따라서 보고서에는 화면에서 실제 확인·내보낸 값만 기록해야 한다. 검색량이 부족해 0으로 나타나는 롱테일도 “수요 0”으로 단정하지 않는다. Trends 공식 안내에 따라 같은 유형의 검색어끼리 비교하고, 차트·CSV에는 출처를 `Google Trends`로 표기한다.

### 4.3 오늘 적용한 콘텐츠 전략

검증되지 않은 상대 관심도 숫자를 인용하는 대신, 서비스 적합성이 높은 핵심어와 넓은 범주어를 함께 배치했다.

- Title: 브랜드명만 쓰지 않고 `대학 연구실 프로젝트·과제·연구노트 관리` 추가
- Description: 교수·학생 대상, 연구 프로젝트·과제·연구노트·일정·장비·성과 명시
- H1: 제품 기능이 아닌 사용자 가치인 “연구실의 프로젝트와 연구 기록을 하나의 흐름으로” 제시
- 본문: `연구 프로젝트 관리`, `연구 과제·연구노트`, `연구실 일정·성과 관리` 섹션 구성
- 과도한 키워드 반복은 피하고 실제 기능 설명 안에서만 사용

## 5. Search Console 소유권 인증 및 사이트맵

배포 전 `.env` 또는 호스팅 환경변수에 아래 두 값을 설정한다.

```dotenv
EXPO_PUBLIC_SITE_URL=https://실제-배포-도메인
EXPO_PUBLIC_GOOGLE_SITE_VERIFICATION=Search-Console-HTML-태그의-content-값
```

그 다음 production을 다시 빌드·배포한다. Search Console에서 URL 접두어 속성으로 실제 URL을 추가하고 “HTML 태그” 인증을 선택한다. 배포 페이지 소스에 `google-site-verification` 메타태그가 있는지 확인한 뒤 인증한다. 이후 `https://실제-배포-도메인/sitemap.xml`을 제출한다.

확인 URL:

- `/` — 정적 소개, canonical, description, 구조화 데이터
- `/robots.txt` — 크롤링 규칙과 sitemap 위치
- `/sitemap.xml` — 공개 루트 URL
- `/login` — 앱 진입(robots에서 제외)

현재는 실제 배포 도메인과 Search Console 인증 토큰이 제공되지 않았으므로 “소유권 인증 완료”라고 주장하지 않는다.

## 6. V1과 V2 차이

| 항목 | V1 최초 버전 | V2 개선 버전 |
|---|---|---|
| 루트 페이지 | 로그인/앱 리다이렉트 | 공개 서비스 소개 정적 HTML |
| 제목 | 검색 의도 반영 없음 | LABFLOW + 대학 연구실 프로젝트·과제·연구노트 관리 |
| 설명 | 없음 | 대상 사용자와 6개 핵심 기능 요약 |
| 검색 접근성 | JS 앱 의존 | JS 없이 본문·링크·메타데이터 확인 가능 |
| 키워드 콘텐츠 | 로그인 중심 | 연구실 관리·연구노트·프로젝트·과제·일정·성과 |
| canonical/OG | 없음 | canonical, Open Graph 제공 |
| 구조화 데이터 | 없음 | Schema.org SoftwareApplication JSON-LD |
| robots/sitemap | 없음 | 자동 생성 및 검증 |
| Search Console 인증 | 없음 | 환경변수로 메타태그 주입 가능 |
| 배포 설정 | 없음 | Vercel build/output/rewrite/header 설정 |
| 핵심 앱/Supabase | 기존 기능 | 변경 없음 |

## 7. 노출 분석 계획과 미수집 데이터

### 7.1 현재 실제 확보된 증빙

- V1 웹 export 성공 로그
- V2 build 및 SEO 파일 검증 성공 로그
- TypeScript 검사 성공
- 17개 자동 테스트 통과
- 정적 공개 페이지 소스
- 로컬 개선 페이지 캡처 `screenshots/web_landing_v2.png`
- robots.txt와 sitemap.xml
- Trends 비교 검색어 및 재현 URL
- V1/V2 변경 비교표

### 7.2 아직 확보되지 않은 자료

- 실제 production 배포 URL과 배포 ID
- 배포 화면 캡처
- Search Console 소유권 인증 성공 화면
- Search Console sitemap 제출 성공 화면
- V1 배포 후 7일간 총 클릭수, 총 노출수, 평균 CTR, 평균 게재순위
- V2 재배포 후 7일간 동일 지표
- Google Trends 차트 캡처와 내려받은 CSV의 실제 수치

위 항목은 계정 접근 또는 시간 경과가 필요하다. 본 과제 제출 시 `미수집(제출일과 배포일이 동일하여 관측 기간 미경과)`으로 표기한다.

### 7.3 후속 1주 분석표(빈 양식)

| 버전 | 관측 기간 | 클릭 | 노출 | CTR | 평균 게재순위 | 상태 |
|---|---|---:|---:|---:|---:|---|
| V1 | 배포일~+7일 | — | — | — | — | 미수집 |
| V2 | 재배포일~+7일 | — | — | — | — | 미수집 |

두 기간은 길이, 국가, 검색 유형을 동일하게 맞추고 Search Console에서 CSV를 내보낸다. 변화율은 데이터 확보 후 `(V2 - V1) / V1 × 100`으로 계산한다. V1이 0이면 변화율을 계산하지 않고 “비교 불가”로 쓴다.

## 8. 배포 및 제출 체크리스트

1. 호스팅에 `EXPO_PUBLIC_SITE_URL`, 기존 Supabase 변수, Google 인증값 설정
2. `npm run build:web` 실행 후 `npm run verify:web` 확인
3. Vercel production 배포
4. 루트, 로그인, robots.txt, sitemap.xml 접속 확인 및 캡처
5. Search Console HTML 태그 인증
6. sitemap.xml 제출 및 화면 캡처
7. Google Trends 비교 화면 캡처·CSV 저장(출처 표기)
8. 보고서에 실제 URL·배포 시각·배포 ID만 추가
9. 1주 지표는 미수집 상태로 제출하고, 허위 숫자를 넣지 않음

## 9. 결론

제출일 당일 확보 가능한 범위에서 LABFLOW를 검색 가능한 웹 서비스 구조로 개선했다. 기존 Supabase 기반 핵심 앱을 보존하면서 공개 정적 소개, 검색 메타데이터, 구조화 데이터, robots.txt, sitemap.xml, Search Console 인증 주입 방식, Vercel 배포 설정과 자동 검증을 마련했다. 다만 Search Console의 두 차례 7일 관측은 시간상 수행할 수 없으므로 수치를 생성하지 않았고, 실제 관측 후 보완해야 할 항목으로 분리했다.

## 참고 자료

- [Google 검색 센터: Google 트렌드 시작하기](https://developers.google.com/search/docs/monitor-debug/trends-start?hl=ko)
- [Google Trends 데이터 이해하기](https://newsinitiative.withgoogle.com/ko-kr/resources/trainings/fundamentals/google-trends-understanding-the-data/)
- [Google Trends 데이터 내보내기·인용](https://support.google.com/trends/answer/4365538?hl=ko)

