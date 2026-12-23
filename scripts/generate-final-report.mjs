import {readFile,writeFile} from 'node:fs/promises';
import {Document,Packer,Paragraph,TextRun,HeadingLevel,ImageRun,PageBreak,Table,TableRow,TableCell,WidthType,AlignmentType,BorderStyle,Header,Footer,PageNumber,ShadingType} from 'docx';

const dir='docs/submission';
const docxOut=`${dir}/revision_2026-12-28/LABFLOW_수정보고서_초안.docx`;
const htmlOut=`${dir}/revision_2026-12-28/LABFLOW_수정보고서_초안.html`;
const blue='3157D5',navy='17233B',slate='526079',light='E9EEFF',line='DCE3EE';
const font='Malgun Gothic';
const p=(t,opt={})=>new Paragraph({spacing:{after:opt.after??120,line:opt.line??340},alignment:opt.align,children:[new TextRun({text:t,font,size:opt.size??20,color:opt.color??'334155',bold:opt.bold,italics:opt.italics})]});
const h1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,spacing:{before:220,after:180},children:[new TextRun({text:t,font,size:34,bold:true,color:navy})]});
const h2=t=>new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:180,after:100},children:[new TextRun({text:t,font,size:25,bold:true,color:blue})]});
const bullet=t=>new Paragraph({bullet:{level:0},spacing:{after:70,line:310},children:[new TextRun({text:t,font,size:19,color:'334155'})]});
const page=()=>new Paragraph({children:[new PageBreak()]});
const caption=t=>p(t,{align:AlignmentType.CENTER,size:17,color:slate,italics:true,after:170});
async function image(path,width=610,height=390){return new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:100,after:80},children:[new ImageRun({data:await readFile(path),transformation:{width,height},type:'png'})]})}
const cell=(t,head=false,width)=>new TableCell({width:width?{size:width,type:WidthType.PERCENTAGE}:undefined,shading:head?{fill:navy,type:ShadingType.CLEAR}:undefined,margins:{top:90,bottom:90,left:110,right:110},children:[new Paragraph({spacing:{after:0,line:270},children:[new TextRun({text:t,font,size:17,bold:head,color:head?'FFFFFF':'334155'})]})]});
const table=rows=>new Table({width:{size:100,type:WidthType.PERCENTAGE},borders:Object.fromEntries(['top','bottom','left','right','insideHorizontal','insideVertical'].map(k=>[k,{style:BorderStyle.SINGLE,size:1,color:line}])),rows:rows.map((r,i)=>new TableRow({children:r.map(v=>cell(v,i===0))}))});

const c=[];
c.push(new Paragraph({spacing:{before:1750,after:180},alignment:AlignmentType.CENTER,children:[new TextRun({text:'기말 과제 결과보고서',font,size:28,bold:true,color:blue})]}));
c.push(new Paragraph({spacing:{after:240},alignment:AlignmentType.CENTER,children:[new TextRun({text:'LABFLOW',font,size:58,bold:true,color:navy})]}));
c.push(new Paragraph({spacing:{after:650},alignment:AlignmentType.CENTER,children:[new TextRun({text:'대학 연구실 프로젝트 및 업무 관리 플랫폼 개발과\n웹 검색 최적화',font,size:32,bold:true,color:navy,break:1})]}));
c.push(table([['구분','내용'],['과제명','웹 서비스 개발 및 검색 데이터 기반 개선'],['서비스명','LABFLOW'],['제출일','2026년 12월 21일'],['학번',''],['성명','']]));
c.push(p('※ 학번과 성명은 제출자가 직접 기입합니다.',{align:AlignmentType.CENTER,size:16,color:slate,after:0}),page());

c.push(h1('목차'));
['1. 프로젝트 개요','2. 디자인씽킹 기반 문제 해결','3. 서비스 소개 및 주요 기능','4. 개발 환경과 시스템 구성','5. 실제 구현 결과','6. 웹 공개 페이지와 SEO 개선','7. V1/V2 및 Search Console 측정','8. 검증 결과','9. 결과 및 한계점','10. 결론'].forEach((x,i)=>c.push(p(`${x}${'.'.repeat(Math.max(4,54-x.length))}${i+2}`,{size:21,after:105})));
c.push(page());

c.push(h1('1. 프로젝트 개요'),h2('1.1 개발 배경'));
c.push(p('대학 연구실에서는 교수와 학생이 여러 연구과제와 공동 업무를 동시에 수행한다. 일정, 담당자, 진행 상황 및 피드백을 메신저나 개별 문서로 관리하면 정보가 분산되고, 현재 상태와 변경 이력을 일관되게 파악하기 어렵다. 특히 여러 학생이 하나의 프로젝트에 참여하는 환경에서는 업무 배정, 진행률 확인, 담당자 변경 및 교수 승인 절차를 체계적으로 관리할 필요가 있다.'));
c.push(p('LABFLOW는 이러한 문제를 줄이기 위해 연구실 단위의 프로젝트와 구성원별 업무 흐름을 통합 관리하는 플랫폼으로 기획하였다. 본 과제에서는 기존 핵심 기능과 Supabase 구조를 유지하면서 웹 빌드 가능 여부를 검증하고, 검색엔진이 서비스 목적을 이해할 수 있도록 공개 소개 페이지와 기본 SEO 요소를 추가하였다.'));
c.push(h2('1.2 개발 목적'));
['교수와 학생의 역할에 따른 기능 및 접근 권한 구분','연구실 단위 프로젝트와 구성원 관리','학생별 업무 배정, 진행률 및 검토 상태 관리','학생 간 업무 양도·교환과 교수 최종 승인 흐름 구현','연구노트, 일정, 장비 예약 및 성과 정보의 통합 관리','검색엔진이 접근 가능한 공개 소개 페이지와 SEO 기반 마련'].forEach(x=>c.push(bullet(x)));
c.push(h2('1.3 수행 범위'));
c.push(p('본 보고서의 “완료”는 현재 코드와 로컬 빌드에서 확인된 범위를 의미한다. 실제 외부 웹 배포와 Google Search Console 소유권 등록은 2026년 12월 22일 현재 확인되지 않았다. Search Console 최초 3일 및 개선 후 3일 실적은 실제 배포·등록 이후에만 기록하며, 미확인 수치를 작성하지 않는다.'),page());

c.push(h1('2. 디자인씽킹 기반 문제 해결'),h2('2.1 공감: 연구실 업무 상황 파악'));
c.push(p('대학 연구실에서는 교수가 프로젝트를 계획하고 여러 학생에게 세부 업무를 배정한다. 학생은 진행률과 연구 기록을 남기고, 교수는 전체 진행 상황과 마감 위험을 확인해야 한다. 업무가 메신저, 구두 전달, 개인 문서에 나뉘면 학생별 담당 업무와 변경 이력을 확인하기 어렵고, 담당자 변경 과정도 기록되지 않는다. 본 단계는 개발 과정에서 정리한 업무 시나리오를 근거로 하며 실제 사용자 인터뷰나 설문을 수행한 결과는 아니다.'));
c.push(h2('2.2 문제 정의'));
c.push(p('핵심 문제를 ① 교수와 학생의 역할별 권한 구분, ② 담당자·마감·진행률·피드백의 통합 관리, ③ 업무 양도·교환 시 상대 동의와 교수 승인의 기록으로 구체화하였다. 이에 LABFLOW의 목표를 연구실 구성원이 같은 프로젝트 정보를 공유하면서 역할에 따라 업무를 배정·수행·검토하고 담당자 변경 이력을 남길 수 있는 서비스 구현으로 설정하였다.'));
c.push(h2('2.3 아이디어 도출'));
c.push(table([['문제','구현 방안'],['프로젝트·업무 현황이 분산됨','연구실·프로젝트·업무 통합 화면'],['교수와 학생의 권한이 다름','역할별 메뉴, 접근 제한 및 Supabase RLS'],['담당자·마감·우선순위가 불명확함','교수 업무 배정과 학생별 업무 목록'],['진행 상황 추적이 어려움','진행률, 변경 이력, 댓글 및 검토 상태'],['담당자 변경 과정이 기록되지 않음','양도·교환 요청 → 상대 수락 → 교수 승인']]));
c.push(h2('2.4 프로토타입'));
c.push(p('Expo Router와 React Native Web으로 교수·학생 역할별 화면을 만들고, 데모 데이터로 업무 흐름을 확인한 뒤 Supabase 스키마, 인증, RLS와 RPC를 연결하였다. 프로토타입에는 대시보드, 연구실·프로젝트, 업무 배정·진행률, 댓글·검토, 업무 토스, 연구노트·일정·장비·포트폴리오와 공개 소개 페이지가 포함된다.'));
c.push(h2('2.5 테스트'));
c.push(p('외부 사용자를 대상으로 한 사용성 테스트는 수행하지 않았다. TypeScript 검사, 17개 자동 테스트, Expo 웹 빌드, SEO 산출물 검사와 로컬 화면 확인으로 구현 상태를 검증하였다. 이 검증은 실제 다중 계정 사용성 평가나 검색 성과 분석을 대신하지 않는다.'),page());

c.push(h1('3. 서비스 소개 및 주요 기능'),h2('3.1 서비스 개요'));
c.push(p('LABFLOW는 교수와 대학원생이 연구 프로젝트, 개인 과제, 연구노트, 일정, 장비 예약 및 연구 성과를 하나의 흐름으로 관리하도록 지원하는 Expo 기반 연구실 협업 애플리케이션이다. PC 웹과 모바일 화면을 고려하여 구성하였으며, 교수와 학생에게 역할별 메뉴와 작업 권한을 제공한다.'));
c.push(await image(`${dir}/screenshots/login.png`,610,424),caption('그림 1. LABFLOW 로그인 화면과 역할별 데모 계정'));
c.push(h2('3.2 사용자 역할'));
c.push(table([['역할','주요 기능'],['교수','연구실 방·프로젝트 관리, 학생 초대·승인, 업무 배정, 진행 상태 확인, 검토 및 업무 토스 최종 승인'],['학생','배정 업무 확인, 진행률 수정, 연구 기록·댓글 작성, 업무 양도·교환 요청, 일정 및 포트폴리오 관리']]));
c.push(page());

c.push(h2('3.3 연구실 및 프로젝트 관리'));
c.push(p('교수는 연구실 내 방을 구성하고 학생을 초대하거나 가입 요청을 승인할 수 있다. 프로젝트에는 참여 구성원, 기간, 상태 및 진행률 정보를 연결하였다. 학생은 자신이 참여한 연구실과 프로젝트를 기준으로 관련 업무를 확인한다.'));
c.push(await image(`${dir}/screenshots/room_management.png`,610,424),caption('그림 2. 교수용 연구실 방 및 구성원 관리 화면'));
c.push(await image(`${dir}/screenshots/projects.png`,610,360),caption('그림 3. 연구 프로젝트 목록과 진행 상태'));
c.push(page());

c.push(h2('3.4 업무 배정과 진행률 관리'));
c.push(p('교수는 프로젝트 업무를 생성하고 담당 학생, 우선순위 및 마감일을 지정할 수 있다. 학생은 자신에게 배정된 업무의 진행률을 수정하고 댓글로 수행 내용을 공유한다. 진행률 변경 이력과 작성자 정보는 별도로 관리하며, 교수 검토 과정에서 승인 또는 수정 요청을 처리할 수 있다.'));
c.push(await image(`${dir}/screenshots/task_assignment.png`,610,424),caption('그림 4. 담당 학생·우선순위·기간을 지정하는 업무 배정 화면'));
c.push(await image(`${dir}/screenshots/task_progress_comments.png`,610,424),caption('그림 5. 학생의 업무 진행률, 변경 이력 및 댓글 화면'));
c.push(page());

c.push(h2('3.5 업무 양도·교환과 승인'));
c.push(p('학생은 본인에게 배정된 업무에 대해 같은 프로젝트의 다른 학생에게 양도 또는 교환을 요청할 수 있다. 상대 학생의 수락 후 교수의 최종 승인이 있어야 담당자가 변경된다. 중복 요청 방지, 배정 버전 확인, 승인 이력 및 알림 로직을 Zustand 상태 로직과 Supabase RPC에 구현하였다. 다만 실제 교수·학생 Supabase 계정을 사용한 종단 간 다중 사용자 통합 테스트는 수행하지 못했으므로, 운영 환경에서 검증 완료된 기능으로 표현하지 않는다.'));
c.push(h2('3.6 기타 구현 기능'));
['연구노트 작성·검색과 댓글','월간 일정 및 회의·학회·마감 일정 등록','연구 장비 예약 정보 관리','연구 성과 및 학생 포트폴리오 작성·공개 미리보기','알림, 통합 검색 및 보고서 관련 화면'].forEach(x=>c.push(bullet(x)));
c.push(page());

c.push(h1('4. 개발 환경과 시스템 구성'),h2('4.1 개발 환경'));
c.push(table([['구분','사용 기술'],['프레임워크','Expo 52 / React Native / React Native Web'],['라우팅','Expo Router 4'],['개발 언어','TypeScript'],['데이터베이스·인증','Supabase PostgreSQL / Supabase Auth'],['상태 관리','Zustand'],['데이터 요청','TanStack React Query'],['입력 검증','React Hook Form / Zod'],['테스트','Vitest, TypeScript 정적 검사'],['웹 산출물','Expo Web export + 정적 SEO 후처리']]));
c.push(h2('4.2 데이터 및 권한 구조'));
c.push(p('Supabase 마이그레이션에는 사용자 프로필, 연구실, 방, 구성원, 프로젝트, 개인·프로젝트 업무, 배정 정보, 업무 토스 요청·이력, 댓글 및 알림 등의 구조가 포함되어 있다. RLS 정책과 security definer RPC를 사용하여 사용자 역할과 참여 관계에 따라 접근을 제한하도록 설계하였다.'));
c.push(p('애플리케이션은 환경변수에 따라 Supabase 서비스 모드와 데모용 로컬 데이터 모드를 구분한다. 이번 SEO 작업에서는 기존 Supabase URL, anon key 및 모드 판별 방식을 수정하지 않았으며 service role key를 프런트엔드에 추가하지 않았다. 일부 화면과 데모 흐름은 로컬 상태 데이터에 의존하므로 실제 다중 사용자 운영 완성도로 과장하지 않았다.'));
c.push(page());

c.push(h1('5. 실제 구현 결과'),h2('5.1 교수 대시보드'));
c.push(p('교수 화면은 연구실의 주요 현황, 학생별 진행 상황, 프로젝트 및 검토 대상을 확인하는 용도로 구성하였다. 역할 제한 컴포넌트와 상태 로직을 통해 교수 전용 기능을 구분한다.'));
c.push(await image(`${dir}/screenshots/professor_dashboard.png`,610,424),caption('그림 6. 교수용 연구실 통합 대시보드'));
c.push(h2('5.2 학생 대시보드'));
c.push(p('학생 화면은 오늘의 업무, 마감 일정 및 연구 활동을 중심으로 구성하였다. 배정된 업무만 수정할 수 있도록 상태 로직을 적용하고, 교수 또는 다른 학생의 업무 변경을 제한하는 검증을 포함하였다.'));
c.push(await image(`${dir}/screenshots/student_dashboard.png`,610,424),caption('그림 7. 학생용 개인 업무 대시보드'));
c.push(page());

c.push(h1('6. 웹 공개 페이지와 SEO 개선'),h2('6.1 개선 필요성'));
c.push(p('기존 앱의 루트 경로는 로그인 여부에 따라 로그인 또는 내부 앱으로 이동하는 구조였고, 검색엔진에 서비스 목적과 기능을 설명하는 공개 콘텐츠가 없었다. 또한 robots.txt, sitemap.xml, canonical URL 및 구조화 데이터가 준비되어 있지 않았다.'));
c.push(h2('6.2 공개 소개 페이지'));
c.push(p('개선 버전에서는 검색봇이 JavaScript를 실행하지 않아도 읽을 수 있는 정적 HTML 소개 페이지를 루트 경로에 생성하였다. 서비스 대상, 핵심 가치, 프로젝트·과제·연구노트·일정·성과 관리 기능을 명확히 제시하고 로그인 앱으로 연결하였다.'));
c.push(await image(`${dir}/screenshots/web_landing_v2.png`,610,424),caption('그림 8. 검색엔진 접근을 고려한 LABFLOW 공개 소개 페이지'));
c.push(page());

c.push(h2('6.3 적용한 SEO 요소'));
c.push(table([['항목','실제 적용 내용'],['Title','LABFLOW | 대학 연구실 프로젝트·과제·연구노트 관리'],['Meta Description','대상 사용자와 프로젝트·과제·연구노트·일정·장비·성과 기능 요약'],['Canonical / Open Graph','대표 URL 및 공유용 제목·설명 설정'],['구조화 데이터','Schema.org SoftwareApplication JSON-LD'],['robots.txt','공개 루트 허용, 로그인 및 내부 업무 경로 제외, sitemap 위치 제공'],['sitemap.xml','공개 소개 페이지 URL 제공'],['Search Console 인증 준비','환경변수로 HTML meta 인증값을 삽입하도록 구현'],['배포 설정','Vercel 빌드·출력·내부 앱 rewrite 설정 작성']]));
c.push(h2('6.4 Google Trends 검색어 선정'));
c.push(p('서비스 기능과 사용자 검색 의도를 기준으로 “연구실 관리”, “연구노트”, “프로젝트 관리”, “과제 관리”, “대학원생 일정 관리”를 비교 후보로 선정하였다. 다만 Google Trends에서 차트 또는 CSV 데이터를 실제 수집·분석하지 않았으므로 특정 검색어의 관심도가 높다고 결론 내리지 않았다. 제목과 본문 개선은 검색량 수치가 아니라 서비스 적합성과 정보 명확성을 기준으로 수행하였다.'));
c.push(page());

c.push(h1('7. V1/V2 및 Search Console 측정'));
c.push(p('본 비교에서 V1은 SEO 작업 전 코드 상태, V2는 2026년 12월 21일 로컬 빌드로 확인한 개선 코드 상태를 뜻한다. 두 상태 모두 외부 production 배포 버전이나 Search Console 관측 기간을 의미하지 않는다.'));
c.push(table([['항목','V1: 기존 상태','V2: 개선 상태'],['루트 페이지','로그인 또는 앱으로 이동','검색 가능한 정적 서비스 소개'],['서비스 설명','로그인 중심','대상 사용자·가치·핵심 기능 명시'],['Title/Description','검색 의도 반영 없음','연구실·프로젝트·과제·연구노트 중심 문구'],['검색 접근성','클라이언트 앱 의존','JavaScript 없이 소개 본문 확인'],['Canonical/OG','없음','적용'],['구조화 데이터','없음','SoftwareApplication JSON-LD'],['robots/sitemap','없음','빌드 시 자동 생성'],['인증 지원','없음','Search Console meta 값 주입 지원'],['Supabase 핵심 기능','기존 구현','변경 없이 유지']]));
c.push(h2('7.1 코드 상태 비교 해석'));
c.push(p('V2에서 확인된 개선은 공개 정보 구조와 기술적 SEO 기반의 추가이다. 2026년 12월 22일 현재 외부 배포와 Search Console 등록은 확인되지 않아 검색 성과 향상을 주장할 수 없다.'));
c.push(h2('7.2 최초 3일 및 개선 후 3일 측정표'));
c.push(table([['구분','관측 기간','클릭','노출','CTR','평균 게재순위','상태'],['V1 최초 3일','미정','—','—','—','—','미측정'],['V2 개선 후 3일','미정','—','—','—','—','미측정']]));
c.push(p('위 표는 실제 Search Console 화면과 CSV를 확인한 뒤에만 수정한다. 0, 데이터 없음, 처리 중, 미측정을 구분하고 최신 점선 구간은 예비 데이터로 표시한다.'),page());
c.push(page());

c.push(h1('8. 검증 결과'),h2('8.1 자동 검증'));
c.push(table([['검증 항목','결과','범위'],['웹 빌드','성공','Expo Web 번들 및 dist 산출물 생성'],['TypeScript 검사','통과','tsc --noEmit'],['자동 테스트','17개 통과','7개 테스트 파일의 권한·진행률·검토·업무 흐름 등'],['SEO 산출물 검사','통과','필수 파일 5개 존재 및 SEO 항목 4개 확인'],['브라우저 렌더링','확인','로컬 공개 소개 페이지 캡처'],['실제 다중 계정 통합 테스트','미실시','Supabase 교수·학생 계정 간 전체 흐름']]));
c.push(h2('8.2 웹 빌드 오류와 해결'));
c.push(p('Windows PowerShell 실행 정책으로 npm.ps1을 실행할 수 없는 문제는 npm.cmd를 사용하여 해결하였다. Expo 정적 사전 렌더링에서는 현재 의존성 조합의 resetServerContext 오류가 발생하여, 검색용 루트 페이지는 완전한 정적 HTML로 생성하고 인증 이후 앱은 기존 SPA 번들로 제공하는 방식으로 구성하였다. 이 구조는 공개 소개 콘텐츠의 검색 접근성을 확보하면서 기존 앱 동작을 유지한다.'));
c.push(page());

c.push(h1('9. 결과 및 한계점'),h2('9.1 실제 성과'));
['연구실·프로젝트·업무·연구 기록을 관리하는 역할별 애플리케이션 구현','업무 양도·교환, 상대 수락 및 교수 승인 로직과 데이터베이스 RPC 구성','Supabase Auth, RLS 및 역할 기반 접근 구조 유지','웹 빌드 성공과 17개 자동 테스트 통과','정적 공개 소개 페이지와 기본 SEO 요소 구현','재현 가능한 빌드·SEO 검증 스크립트 및 배포 설정 작성'].forEach(x=>c.push(bullet(x)));
c.push(h2('9.2 제출 시점의 한계'));
c.push(p('실제 웹 배포는 완료하지 않았다. 따라서 production URL, 배포 ID 및 외부 접속 화면은 확보하지 못하였다. Google Search Console에도 사이트를 등록하거나 소유권을 인증하지 않았으며 sitemap 제출도 수행하지 않았다. 보고서의 Search Console 관련 내용은 인증 메타태그와 sitemap 파일을 준비한 결과만을 의미한다.'));
c.push(p('제출일과 개선 작업일이 동일하여 최초 배포 후 1주일 및 개선 재배포 후 1주일의 검색 노출 데이터를 수집할 수 없었다. 이에 따라 노출 수, 클릭 수, CTR 및 평균 게재순위는 모두 미수집이며, 임의 수치나 추정치를 작성하지 않았다. Google Trends 역시 비교 검색어만 선정하였고 실제 차트·CSV 분석은 수행하지 않았다.'));
c.push(table([['데이터 항목','현재 상태'],['V1 1주 노출·클릭·CTR·순위','미수집'],['V2 1주 노출·클릭·CTR·순위','미수집'],['Google Trends 상대 관심도·연관 검색어','미수집'],['Search Console 소유권 인증·sitemap 제출','미완료'],['실제 production 배포','미완료']]));
c.push(h2('9.3 기술적 제한'));
c.push(p('자동 테스트는 핵심 상태 로직을 검증하지만 실제 네트워크, 여러 브라우저, 여러 Supabase 계정이 동시에 참여하는 운영 조건을 모두 대체하지 않는다. 또한 일부 기능은 데모용 로컬 데이터 모드에서도 동작하므로, 실제 서비스 운영 전에는 Supabase 마이그레이션 적용 상태와 RLS 정책을 별도로 통합 검증해야 한다.'));
c.push(page());

c.push(h1('10. 결론'));
c.push(p('본 프로젝트에서는 대학 연구실의 프로젝트와 구성원별 업무를 통합 관리하기 위한 LABFLOW를 구현하였다. 교수와 학생의 역할을 구분하고, 프로젝트·업무 배정·진행률·피드백·업무 양도 및 교환·교수 승인 흐름을 코드와 데이터베이스 구조에 반영하였다. 아울러 기존 애플리케이션의 Supabase 설정과 핵심 기능을 유지하면서 검색엔진이 서비스 목적을 확인할 수 있는 공개 소개 페이지, 메타데이터, robots.txt, sitemap.xml 및 구조화 데이터를 추가하였다.'));
c.push(p('웹 빌드, TypeScript 검사, 17개 자동 테스트 및 SEO 산출물 검사는 성공하였다. 다만 본 과제의 제출 시점에는 외부 웹 배포와 Search Console 등록이 완료되지 않았고, 개선 전후 각 1주간의 검색 데이터 및 Google Trends 실제 분석 데이터도 확보하지 못하였다. 따라서 본 보고서는 확인 가능한 구현 및 검증 결과를 중심으로 작성하였으며, 검색 성과 향상을 입증하는 수치는 제시하지 않았다.'));
c.push(p('이 과정을 통해 기능 구현뿐 아니라 공개 정보 구조, 검색 접근성, 검증 범위와 실제 운영 데이터의 구분이 웹 서비스 평가에서 중요함을 확인하였다.'));
c.push(h2('참고 및 제출 산출물'));
['LABFLOW 소스 코드 및 Supabase 마이그레이션','웹 빌드 산출물: dist/index.html, dist/app.html, robots.txt, sitemap.xml','자동 검증: npm run typecheck, npm test, npm run verify:web','Google 검색 센터 및 Google Trends 공식 안내 문서'].forEach(x=>c.push(bullet(x)));

const header=new Header({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[new TextRun({text:'LABFLOW 기말 과제 결과보고서',font,size:16,color:'7B8799'})]})]});
const footer=new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({text:'LABFLOW  |  ',font,size:16,color:'7B8799'}),new TextRun({children:[PageNumber.CURRENT],font,size:16,color:'7B8799'})]})]});
const doc=new Document({creator:'LABFLOW',title:'LABFLOW 기말 과제 최종보고서',description:'대학 연구실 프로젝트 및 업무 관리 플랫폼 개발과 웹 검색 최적화',styles:{default:{document:{run:{font,size:20},paragraph:{spacing:{line:330}}}},paragraphStyles:[{id:'Title',name:'Title',basedOn:'Normal',next:'Normal',run:{font,color:navy,size:52,bold:true}}]},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:900,right:900,bottom:850,left:900}}},headers:{default:header},footers:{default:footer},children:c}]});
await writeFile(docxOut,await Packer.toBuffer(doc));

const imgs={};
for(const name of ['login.png','room_management.png','projects.png','task_assignment.png','task_progress_comments.png','professor_dashboard.png','student_dashboard.png','web_landing_v2.png']) imgs[name]=(await readFile(`${dir}/screenshots/${name}`)).toString('base64');
const img=(name,cap)=>`<figure><img src="data:image/png;base64,${imgs[name]}"><figcaption>${cap}</figcaption></figure>`;
const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>LABFLOW 기말 과제 최종보고서</title><style>@page{size:A4;margin:18mm 17mm 18mm}*{box-sizing:border-box}body{font-family:'Malgun Gothic','Noto Sans KR',sans-serif;color:#27364c;font-size:10.5pt;line-height:1.65;margin:0}h1{font-size:21pt;color:#17233b;border-bottom:2px solid #3157d5;padding-bottom:7px;margin:0 0 16px}h2{font-size:14pt;color:#3157d5;margin:20px 0 8px}p{margin:0 0 10px;text-align:justify}ul{margin:5px 0 12px;padding-left:22px}li{margin:4px 0}table{width:100%;border-collapse:collapse;margin:12px 0 18px;font-size:9.5pt}th{background:#17233b;color:white}th,td{border:1px solid #dce3ee;padding:8px;text-align:left;vertical-align:top}figure{margin:14px auto 19px;text-align:center;break-inside:avoid}figure img{max-width:100%;max-height:135mm;border:1px solid #dce3ee}figcaption{font-size:9pt;color:#526079;margin-top:6px}.page{break-before:page}.cover{height:250mm;display:flex;flex-direction:column;justify-content:center;text-align:center}.cover h1{font-size:38pt;border:0;margin:10px}.cover h2{font-size:22pt;color:#17233b}.cover table{width:78%;margin:35px auto}.toc p{font-size:12pt;border-bottom:1px dotted #ccd4e0;padding:7px}.notice{background:#f1f4ff;border-left:4px solid #3157d5;padding:12px}.status-no{color:#b42318;font-weight:bold}.status-ok{color:#176b45;font-weight:bold}</style></head><body>
<section class="cover"><div style="color:#3157d5;font-weight:bold;font-size:16pt">기말 과제 결과보고서</div><h1>LABFLOW</h1><h2>대학 연구실 프로젝트 및 업무 관리 플랫폼 개발과<br>웹 검색 최적화</h2><table><tr><th>구분</th><th>내용</th></tr><tr><td>과제명</td><td>웹 서비스 개발 및 검색 데이터 기반 개선</td></tr><tr><td>서비스명</td><td>LABFLOW</td></tr><tr><td>제출일</td><td>2026년 12월 21일</td></tr><tr><td>학번</td><td></td></tr><tr><td>성명</td><td></td></tr></table><small>학번과 성명은 제출자가 직접 기입합니다.</small></section>
<section class="page toc"><h1>목차</h1>${['1. 프로젝트 개요','2. 서비스 소개 및 주요 기능','3. 개발 환경과 시스템 구성','4. 실제 구현 결과','5. 웹 공개 페이지와 SEO 개선','6. 최초 상태(V1)와 개선 상태(V2) 비교','7. 검증 결과','8. 결과 및 한계점','9. 결론'].map(x=>`<p>${x}</p>`).join('')}</section>
<section class="page"><h1>1. 프로젝트 개요</h1><h2>1.1 개발 배경</h2><p>대학 연구실에서는 교수와 학생이 여러 연구과제와 공동 업무를 동시에 수행한다. 일정, 담당자, 진행 상황 및 피드백을 메신저나 개별 문서로 관리하면 정보가 분산되고 현재 상태와 변경 이력을 일관되게 파악하기 어렵다. LABFLOW는 연구실 단위의 프로젝트와 구성원별 업무 흐름을 통합 관리하기 위해 기획하였다.</p><h2>1.2 개발 목적</h2><ul><li>역할별 기능 및 접근 권한 구분</li><li>연구실 단위 프로젝트와 구성원 관리</li><li>업무 배정, 진행률 및 검토 상태 관리</li><li>업무 양도·교환과 교수 최종 승인 흐름 구현</li><li>검색 가능한 공개 소개 페이지와 SEO 기반 마련</li></ul><p class="notice">본 보고서의 완료 범위는 현재 코드와 로컬 빌드에서 확인한 결과이다. 외부 배포, Search Console 등록, Trends 수치 분석 및 두 차례의 1주 검색 노출 분석은 완료되지 않았다.</p></section>
<section class="page"><h1>2. 서비스 소개 및 주요 기능</h1><p>LABFLOW는 교수와 대학원생이 연구 프로젝트, 개인 과제, 연구노트, 일정, 장비 예약 및 연구 성과를 관리하는 Expo 기반 연구실 협업 애플리케이션이다.</p>${img('login.png','그림 1. LABFLOW 로그인 화면')}<h2>사용자 역할</h2><table><tr><th>교수</th><th>학생</th></tr><tr><td>연구실·프로젝트 관리, 학생 초대·승인, 업무 배정, 검토 및 업무 토스 최종 승인</td><td>배정 업무 확인, 진행률 수정, 기록·댓글 작성, 업무 양도·교환 요청</td></tr></table></section>
<section class="page"><h1>2. 서비스 주요 기능</h1><h2>연구실 및 프로젝트 관리</h2><p>교수는 연구실 방과 구성원을 관리하고 프로젝트의 참여자, 기간, 상태와 진행률을 연결한다.</p>${img('room_management.png','그림 2. 연구실 방 및 구성원 관리')}${img('projects.png','그림 3. 프로젝트 목록과 진행 상태')}</section>
<section class="page"><h1>2. 서비스 주요 기능</h1><h2>업무 배정 및 진행률 관리</h2><p>교수는 담당 학생, 우선순위와 마감일을 지정한다. 학생은 본인 업무의 진행률을 수정하고 수행 내용을 댓글로 공유한다.</p>${img('task_assignment.png','그림 4. 교수의 업무 배정 화면')}${img('task_progress_comments.png','그림 5. 진행률, 변경 이력 및 댓글')}</section>
<section class="page"><h1>3. 개발 환경과 시스템 구성</h1><table><tr><th>구분</th><th>사용 기술</th></tr><tr><td>프레임워크</td><td>Expo 52 / React Native / React Native Web</td></tr><tr><td>언어·라우팅</td><td>TypeScript / Expo Router</td></tr><tr><td>데이터베이스·인증</td><td>Supabase PostgreSQL / Supabase Auth</td></tr><tr><td>상태·요청</td><td>Zustand / TanStack React Query</td></tr><tr><td>테스트</td><td>Vitest / TypeScript 정적 검사</td></tr></table><h2>데이터와 권한</h2><p>Supabase 마이그레이션에는 사용자, 연구실, 프로젝트, 업무, 배정, 토스 요청·이력, 댓글 및 알림 구조가 포함된다. RLS와 RPC로 역할과 참여 관계에 따른 접근을 제한하였다. 일부 데모 흐름은 로컬 상태에 의존하므로 실제 운영 완성도로 과장하지 않았다.</p><h2>업무 토스</h2><p>양도·교환 요청, 상대 수락, 교수 승인, 배정 버전 검증과 이력 기록을 상태 로직 및 Supabase RPC에 구현하였다. 실제 다중 계정 종단 간 검증은 미실시하였다.</p></section>
<section class="page"><h1>4. 실제 구현 결과</h1>${img('professor_dashboard.png','그림 6. 교수용 통합 대시보드')}${img('student_dashboard.png','그림 7. 학생용 개인 대시보드')}</section>
<section class="page"><h1>5. 웹 공개 페이지와 SEO 개선</h1><p>기존 루트는 로그인 중심이어서 검색엔진이 서비스 목적을 파악하기 어려웠다. 개선 버전은 JavaScript 없이 읽을 수 있는 정적 소개 페이지를 제공한다.</p>${img('web_landing_v2.png','그림 8. 개선된 공개 서비스 소개 페이지')}<table><tr><th>항목</th><th>적용 내용</th></tr><tr><td>메타데이터</td><td>Title, Description, Canonical, Open Graph</td></tr><tr><td>구조화 데이터</td><td>SoftwareApplication JSON-LD</td></tr><tr><td>크롤링</td><td>robots.txt, sitemap.xml</td></tr><tr><td>인증 준비</td><td>Search Console meta 환경변수 주입</td></tr></table></section>
<section class="page"><h1>5. Google Trends 검색어 선정</h1><p>“연구실 관리”, “연구노트”, “프로젝트 관리”, “과제 관리”, “대학원생 일정 관리”를 비교 후보로 선정하였다. 그러나 차트 또는 CSV를 실제 수집·분석하지 않았으므로 검색 관심도에 관한 결과는 제시하지 않는다.</p><h1 style="margin-top:35px">6. V1/V2 비교</h1><table><tr><th>항목</th><th>V1</th><th>V2</th></tr><tr><td>루트</td><td>로그인/앱 이동</td><td>정적 서비스 소개</td></tr><tr><td>검색 콘텐츠</td><td>부족</td><td>대상·가치·기능 명시</td></tr><tr><td>메타·구조화 데이터</td><td>없음</td><td>적용</td></tr><tr><td>robots/sitemap</td><td>없음</td><td>자동 생성</td></tr><tr><td>Supabase</td><td>기존 구현</td><td>변경 없이 유지</td></tr></table><p>두 버전은 외부에서 각 1주간 운영한 배포본이 아니라 코드 상태 비교이다. 검색 성과 향상을 의미하지 않는다.</p></section>
<section class="page"><h1>7. 검증 결과</h1><table><tr><th>검증</th><th>결과</th></tr><tr><td>웹 빌드</td><td class="status-ok">성공</td></tr><tr><td>TypeScript</td><td class="status-ok">통과</td></tr><tr><td>자동 테스트</td><td class="status-ok">17개 통과</td></tr><tr><td>SEO 산출물</td><td class="status-ok">파일 5개·검사 4개 통과</td></tr><tr><td>실제 다중 계정 통합 테스트</td><td class="status-no">미실시</td></tr></table><h2>오류 해결</h2><p>PowerShell 정책 문제는 npm.cmd 사용으로 해결하였다. 정적 사전 렌더링 호환성 오류는 검색용 루트를 정적 HTML로 만들고 기존 앱을 SPA 번들로 유지하는 구조로 해결하였다.</p></section>
<section class="page"><h1>8. 결과 및 한계점</h1><h2>실제 성과</h2><ul><li>역할별 연구실·프로젝트·업무 관리 앱 구현</li><li>업무 양도·교환 및 교수 승인 로직 구현</li><li>웹 빌드 및 17개 자동 테스트 통과</li><li>정적 소개 페이지와 SEO 기반 구현</li></ul><h2>미완료·미수집</h2><table><tr><th>항목</th><th>상태</th></tr><tr><td>외부 production 배포</td><td class="status-no">미완료</td></tr><tr><td>Search Console 등록·인증·sitemap 제출</td><td class="status-no">미완료</td></tr><tr><td>V1/V2 각 1주 노출·클릭·CTR·순위</td><td class="status-no">미수집</td></tr><tr><td>Google Trends 실제 분석 데이터</td><td class="status-no">미수집</td></tr></table><p>제출일과 개선일이 동일하여 두 차례의 1주 데이터를 확보할 수 없었다. 본 보고서에는 임의 노출 수치, 클릭률 또는 검색 순위를 작성하지 않았다.</p></section>
<section class="page"><h1>9. 결론</h1><p>LABFLOW는 대학 연구실의 프로젝트와 업무 흐름을 통합 관리하기 위해 교수·학생 역할, 프로젝트, 업무 배정, 진행률, 피드백 및 업무 토스 승인 구조를 구현하였다. 기존 Supabase 설정과 핵심 기능을 유지하면서 공개 소개 페이지와 기술적 SEO 기반을 추가하였다.</p><p>웹 빌드, TypeScript 검사, 17개 자동 테스트 및 SEO 검사는 성공하였다. 다만 외부 배포, Search Console 등록, Google Trends 실제 분석 및 개선 전후 1주 검색 데이터 수집은 완료하지 못하였다. 이에 본 보고서는 실제 확인 가능한 구현 결과만을 성과로 제시한다.</p></section></body></html>`;
await writeFile(htmlOut,html);
console.log(docxOut);console.log(htmlOut);
