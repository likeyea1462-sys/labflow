import {readFile,writeFile} from 'node:fs/promises';
import {Document,Packer,Paragraph,TextRun,HeadingLevel,ImageRun,PageBreak,Table,TableRow,TableCell,WidthType,AlignmentType,BorderStyle} from 'docx';

const out='docs/submission/LABFLOW_MVP_결과보고서_편집용.docx';
const blue='2865E8',navy='10213F',gray='5F6F87';
const title=t=>new Paragraph({heading:HeadingLevel.HEADING_1,spacing:{before:160,after:220},children:[new TextRun({text:t,bold:true,color:navy,font:'Malgun Gothic',size:38})]});
const heading=t=>new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:180,after:100},children:[new TextRun({text:t,bold:true,color:blue,font:'Malgun Gothic',size:25})]});
const text=t=>new Paragraph({spacing:{after:100,line:330},children:[new TextRun({text:t,font:'Malgun Gothic',size:20,color:'334155'})]});
const bullet=t=>new Paragraph({bullet:{level:0},spacing:{after:70},children:[new TextRun({text:t,font:'Malgun Gothic',size:20})]});
const page=()=>new Paragraph({children:[new PageBreak()]});
async function image(path,width=610,height=400){return new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:120,after:100},children:[new ImageRun({data:await readFile(path),transformation:{width,height},type:'png'})]})}
const caption=t=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:150},children:[new TextRun({text:t,italics:true,color:gray,font:'Malgun Gothic',size:17})]});
const cell=(t,bold=false)=>new TableCell({margins:{top:100,bottom:100,left:120,right:120},children:[new Paragraph({children:[new TextRun({text:t,bold,font:'Malgun Gothic',size:18})]})]});
const table=rows=>new Table({width:{size:100,type:WidthType.PERCENTAGE},borders:{top:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'},bottom:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'},left:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'},right:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'},insideHorizontal:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'},insideVertical:{style:BorderStyle.SINGLE,size:1,color:'CBD5E1'}},rows:rows.map((r,i)=>new TableRow({children:r.map(v=>cell(v,i===0))}))});

const c=[];
c.push(new Paragraph({spacing:{before:1800,after:240},children:[new TextRun({text:'LABFLOW',bold:true,color:blue,font:'Malgun Gothic',size:32})]}),new Paragraph({spacing:{after:260},children:[new TextRun({text:'대학 연구실 통합 관리 플랫폼',bold:true,color:navy,font:'Malgun Gothic',size:48})]}),new Paragraph({spacing:{after:800},children:[new TextRun({text:'기본 MVP 구현 및 기능 동작 결과보고서',color:gray,font:'Malgun Gothic',size:26})]}),text('서비스 유형: PC 웹 기반 연구실 관리 MVP'),page());
c.push(title('1. 서비스 개요'),heading('개발 배경'),text('연구실 업무는 메신저, 문서, 일정표에 분산되어 진행 상황과 피드백 이력을 한눈에 파악하기 어렵습니다.'),heading('해결 방향'),text('연구실 방을 중심으로 과제·개인업무·기록·일정·성과를 연결하고 교수와 학생의 권한을 분리합니다.'),heading('주요 사용자'),bullet('연구실 교수'),bullet('대학원생'),bullet('학부생'),heading('핵심 기능'),text('역할별 로그인 · 연구실 방 · 초대 코드 · 업무 배정 · 진행률 · 댓글 및 피드백 · 연구과제 · 일정'),page());
c.push(title('2. MVP 시스템 구성'),text('프론트엔드는 Expo 52, React Native, TypeScript, Expo Router와 React Native Web으로 구성했습니다.'),heading('구성 흐름'),text('교수 계정 → Expo 웹 앱 ↔ Zustand 데모 저장 / Supabase 확장 구조 ← 학생 계정'),heading('업무 흐름'),text('교수 업무 배정 → 학생 수행 → 진행률 및 댓글 → 완료 요청 → 교수 승인 또는 수정 요청'),heading('권한 원칙'),bullet('교수: 방·학생·연구과제 관리, 업무 배정, 조회, 피드백, 승인'),bullet('학생: 본인 업무 수행, 진행률 수정, 기록, 댓글, 완료 요청'),text('운영 데이터베이스용 Supabase RLS와 전용 RPC 마이그레이션도 포함되어 있습니다.'),page());
c.push(title('3. 로그인 및 사용자 권한'),await image('docs/submission/screenshots/login.png',610,424),caption('실제 LABFLOW 웹 로그인 화면'),text('교수 1명과 학생 6명이 서로 다른 사용자 ID를 사용합니다. 로그인 후 역할에 따라 전용 대시보드와 메뉴가 표시됩니다.'),page());
c.push(title('4. 교수 연구실 방 관리'),await image('docs/submission/screenshots/room_management.png',610,424),caption('대학원생 방과 4학년 방 관리'),text('교수는 방을 생성하고 방별 학생을 확인하며 초대 코드와 URL을 발급합니다. 학생은 검증된 초대 코드로 자신이 가입할 방에 참여합니다.'),page());
c.push(title('5. 교수 업무 배정'),await image('docs/submission/screenshots/task_assignment.png',610,424),caption('담당 학생·우선순위·기간을 입력하는 업무 배정 화면'),bullet('업무 제목과 설명'),bullet('담당 학생 및 관련 연구과제'),bullet('마감일과 우선순위'),text('교수는 업무 관리 정보를 수정할 수 있지만 학생 진행률은 직접 변경할 수 없습니다.'),page());
c.push(title('6. 학생 개인과제 및 진행률'),await image('docs/submission/screenshots/task_progress_comments.png',610,424),caption('담당 학생에게만 표시되는 진행률 저장 UI'),text('학생은 자신에게 배정된 업무를 조회하고 진행률을 0~100%로 저장할 수 있습니다. 변경자와 변경 시간이 이력으로 기록되며 교수는 결과만 조회합니다.'),page());
c.push(title('7. 댓글 및 교수 피드백'),await image('docs/submission/screenshots/comments.png',555,578),caption('교수 댓글과 학생 답글'),text('댓글에는 작성자, 작성 시간, 내용과 답글 관계가 표시됩니다. 수정과 삭제는 실제 작성자 ID를 기준으로 제한됩니다.'),page());
c.push(title('8. 연구과제 및 일정 관리'),await image('docs/submission/screenshots/projects.png',610,360),caption('연구과제 목록과 진행 상태'),await image('docs/submission/screenshots/calendar.png',610,360),caption('회의·학회·마감 일정'),page());
c.push(title('9. MVP 동작 검증'),table([['기능','테스트 결과'],['교수·학생 로그인','정상 동작'],['방 생성 및 초대 가입','정상 동작'],['교수 업무 배정·학생 조회','정상 동작'],['학생 진행률 변경','정상 동작'],['교수·타 학생 진행률 변경 차단','정상 동작'],['댓글·답글','정상 동작'],['완료 요청·교수 승인','정상 동작'],['연구과제·일정','정상 동작'],['브라우저 데이터 유지','부분 동작'],['원격 Supabase 연결','테스트 불가']]),heading('자동 검사'),bullet('TypeScript 검사 통과'),bullet('Vitest 6개 파일, 14개 테스트 통과'),bullet('Expo 웹 프로덕션 export 통과'),bullet('Chrome 실제 화면 캡처 통과'),page());
c.push(title('10. 기대효과 및 향후 개발'),heading('기대효과'),bullet('연구실 업무 관리 효율화'),bullet('교수·학생 간 연구 진행 상황 공유'),bullet('업무별 피드백 맥락 보존'),bullet('연구기록과 성과의 지속적인 축적'),heading('향후 개발'),bullet('Supabase 원격 배포와 이메일 인증'),bullet('모바일 앱 푸시 알림'),bullet('AI 연구보고서 자동 생성'),bullet('포트폴리오 자동 정리 및 외부 공유'),bullet('연구실별 연구성과 통계'));

const doc=new Document({styles:{default:{document:{run:{font:'Malgun Gothic',size:20},paragraph:{spacing:{line:300}}}}},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:900,right:900,bottom:900,left:900}}},children:c}]});
await writeFile(out,await Packer.toBuffer(doc));
console.log(out);
