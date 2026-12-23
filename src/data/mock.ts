import { Announcement, DemoAccount, Feedback, LabRoom, Note, Output, PersonalTask, PortfolioItem, Project, RoomInvitation, RoomMember, Schedule, Task } from '../types';
export const demoAccounts: DemoAccount[] = [
  {id:'prof-1',name:'김도윤 교수',email:'professor@labflow.demo',role:'professor',field:'인공지능 · 컴퓨터 비전',avatar:'김',lastActive:'방금 전'},
  {id:'student-1',name:'박서연',email:'seoyeon@labflow.demo',role:'researcher',field:'자세 인식 · 온디바이스 AI',avatar:'박',lastActive:'오늘 09:42'},
  {id:'student-2',name:'이현우',email:'hyunwoo@labflow.demo',role:'researcher',field:'로보틱스 · 비전언어모델',avatar:'이',lastActive:'어제 18:10'},
  {id:'student-3',name:'최유진',email:'yujin@labflow.demo',role:'researcher',field:'멀티모달 센서 분석',avatar:'최',lastActive:'11월 1일'}
  ,{id:'student-4',name:'한지민',email:'jimin@labflow.demo',role:'researcher',field:'컴퓨터 비전 · 학부연구',avatar:'한',lastActive:'오늘 11:20'}
  ,{id:'student-5',name:'정민수',email:'minsu@labflow.demo',role:'researcher',field:'데이터 분석 · 졸업 프로젝트',avatar:'정',lastActive:'어제 16:30'}
  ,{id:'student-6',name:'윤가은',email:'gaeun@labflow.demo',role:'researcher',field:'모바일 AI · 학부연구',avatar:'윤',lastActive:'11월 3일'}
];
export const projects: Project[] = [
  { id:'p1', title:'AI 기반 실시간 이동 자세 인식 시스템 개발', description:'온디바이스 자세 인식 모델과 모바일 피드백 시스템 개발', lead:'김도윤 교수', members:5, progress:68, due:'2026-12-20', status:'진행 중' },
  { id:'p2', title:'로봇 조작을 위한 AI 모델 최적화 연구', description:'경량 비전-언어 모델 기반 로봇 조작 성능 개선', lead:'박서연', members:4, progress:42, due:'2027-02-28', status:'진행 중' },
  { id:'p3', title:'센서 멀티모달 텍스트 분석 연구', description:'다중 센서 시계열과 텍스트 정보의 결합 분석', lead:'이현우', members:3, progress:91, due:'2026-11-30', status:'검토 중' }
];
export const tasks: Task[] = [
  { id:'t1', title:'주간 실험 결과 정리', projectId:'p1', due:'2026-11-04', done:false, assignee:'나' },
  { id:'t2', title:'학회 초록 교수 검토 요청', projectId:'p1', due:'2026-11-06', done:false, assignee:'나' },
  { id:'t3', title:'베이스라인 재현 실험', projectId:'p2', due:'2026-11-02', done:true, assignee:'나' },
  { id:'t4', title:'IRB 관련 문서 확인', projectId:'p3', due:'2026-11-09', done:false, assignee:'최유진' }
];
export const notes: Note[] = [
  { id:'n1', projectId:'p1', title:'포즈 추정 모델 경량화 실험', date:'2026-11-02', content:'MobileNetV3 백본으로 교체하고 입력 해상도별 지연시간을 측정했다.', result:'256px 기준 정확도 91.2%, 지연시간 24ms', issue:'저조도 환경에서 손목 관절 오차 증가', nextPlan:'저조도 증강 데이터로 추가 학습', author:'박서연' },
  { id:'n2', projectId:'p1', title:'실시간 스트리밍 파이프라인 점검', date:'2026-10-30', content:'프레임 큐와 추론 워커 병목을 프로파일링했다.', result:'프레임 드롭 12%에서 3%로 감소', issue:'Android 구형 기기 발열', nextPlan:'추론 주기 동적 조절 구현', author:'이현우' },
  { id:'n3', projectId:'p2', title:'VLM 베이스라인 재현', date:'2026-10-28', content:'공개 체크포인트로 3개 조작 태스크를 재현했다.', result:'평균 성공률 74%', issue:'작은 객체 인식 실패', nextPlan:'크롭 기반 입력 비교', author:'박서연' }
];
export const schedules: Schedule[] = [
  { id:'s1', type:'학회', title:'KCC 2026 논문 제출', date:'2026-11-08', location:'온라인' },
  { id:'s2', type:'회의', title:'주간 연구 미팅', date:'2026-11-05', location:'공학관 402호' },
  { id:'s3', type:'장비', title:'GPU 서버 A100 예약', date:'2026-11-06', location:'서버실' },
  { id:'s4', type:'특허', title:'자세 인식 특허 명세서 검토', date:'2026-11-14' }
];
export const outputs: Output[] = [
  { id:'o1', title:'Efficient On-device Pose Estimation', type:'국제 논문', date:'2026-09-12', projectId:'p1', authors:'박서연, 이현우, 김도윤' },
  { id:'o2', title:'실시간 자세 교정 장치 및 방법', type:'특허 출원', date:'2026-08-21', projectId:'p1', authors:'김도윤, 박서연' },
  { id:'o3', title:'Multimodal Sensor Fusion', type:'학회 발표', date:'2026-07-18', projectId:'p3', authors:'최유진 외 2명' }
];
export const personalTasks: PersonalTask[] = [
 {id:'pt1',ownerId:'student-1',roomId:'room-grad',title:'저조도 증강 데이터셋 정리',description:'실패 샘플을 분류하고 증강 파이프라인에 반영',projectId:'p1',priority:'높음',startDate:'2026-11-02',dueDate:'2026-11-04',status:'진행 중',progress:65,reviewStatus:'검토 전',progressUpdatedBy:'student-1',progressUpdatedAt:'2026-11-03T14:00:00+09:00',professorFeedback:'실내/실외 샘플을 분리해서 비교해 주세요.',assignedBy:'prof-1',sharedWithProfessor:true},
 {id:'pt2',ownerId:'student-1',roomId:'room-grad',title:'KCC 초록 초안 작성',description:'실험 결과 표와 기여점 정리',projectId:'p1',priority:'높음',startDate:'2026-11-01',dueDate:'2026-11-06',status:'진행 중',progress:40,reviewStatus:'검토 전'},
 {id:'pt3',ownerId:'student-1',roomId:'room-grad',title:'논문 3편 리뷰',description:'관련 연구 비교표 업데이트',priority:'보통',startDate:'2026-11-03',dueDate:'2026-11-09',status:'예정',progress:0,reviewStatus:'검토 전'},
 {id:'pt4',ownerId:'student-2',roomId:'room-grad',title:'로봇 조작 베이스라인 실험',description:'3개 태스크 반복 실험',projectId:'p2',priority:'높음',startDate:'2026-11-01',dueDate:'2026-11-08',status:'진행 중',progress:35,reviewStatus:'수정 요청',progressUpdatedBy:'student-2',assignedBy:'prof-1',sharedWithProfessor:true},
 {id:'pt5',ownerId:'student-3',roomId:'room-grad',title:'센서 결측치 분석',description:'결측 구간 통계 산출',projectId:'p3',priority:'보통',startDate:'2026-10-28',dueDate:'2026-11-03',status:'완료',progress:100,reviewStatus:'검토 전',submittedAt:'2026-11-03T18:00:00+09:00'}
];
export const portfolioItems: PortfolioItem[] = [
 {id:'pf1',ownerId:'student-1',category:'대표 프로젝트',title:'실시간 자세 인식 모바일 시스템',description:'모바일 환경에서 30FPS로 동작하는 경량 자세 인식 모델과 피드백 앱을 개발했습니다.',startDate:'2026-03',endDate:'진행 중',skills:['PyTorch','React Native','ONNX'],featured:true,isPublic:true,source:'project',link:'https://github.com/'},
 {id:'pf2',ownerId:'student-1',category:'국제 논문',title:'Efficient On-device Pose Estimation',description:'백본 경량화와 양자화를 통해 정확도를 유지하면서 추론 시간을 단축했습니다.',startDate:'2026-04',endDate:'2026-09',skills:['Computer Vision','Quantization'],featured:false,isPublic:true,source:'output'},
 {id:'pf3',ownerId:'student-2',category:'개인 프로젝트',title:'언어 지시 기반 로봇 조작',description:'비전언어모델의 지시 이해 성능을 로봇 환경에서 평가했습니다.',startDate:'2026-05',endDate:'진행 중',skills:['VLM','ROS2'],featured:true,isPublic:true,source:'project'},
 {id:'pf4',ownerId:'student-3',category:'학회 발표',title:'센서 융합 기반 행동 인식',description:'다중 센서 결측 상황의 강건성을 분석했습니다.',startDate:'2026-02',endDate:'2026-07',skills:['Multimodal','Time Series'],featured:true,isPublic:false,source:'output'}
];
export const rooms:LabRoom[]=[
 {id:'room-grad',labId:'lab-ai',name:'대학원생 방',description:'석·박사 과정 연구활동과 주간 미팅을 관리합니다.',type:'대학원생',isPublic:false,requiresApproval:true},
 {id:'room-senior',labId:'lab-ai',name:'4학년 방',description:'학부 연구생과 졸업 프로젝트를 위한 공간입니다.',type:'4학년',isPublic:false,requiresApproval:true},
 {id:'room-project',labId:'lab-ai',name:'자세 인식 프로젝트',description:'실시간 자세 인식 과제 참여자를 위한 프로젝트 방입니다.',type:'연구 프로젝트',isPublic:false,requiresApproval:false}
];
export const roomMembers:RoomMember[]=[
 {roomId:'room-grad',userId:'student-1',status:'active',joinedAt:'2026-03-02'},{roomId:'room-grad',userId:'student-2',status:'active',joinedAt:'2026-03-02'},{roomId:'room-grad',userId:'student-3',status:'active',joinedAt:'2026-03-02'},
 {roomId:'room-project',userId:'student-1',status:'active',joinedAt:'2026-08-10'},{roomId:'room-project',userId:'student-2',status:'active',joinedAt:'2026-08-10'}
 ,{roomId:'room-senior',userId:'student-4',status:'active',joinedAt:'2026-09-01'},{roomId:'room-senior',userId:'student-5',status:'active',joinedAt:'2026-09-01'},{roomId:'room-senior',userId:'student-6',status:'active',joinedAt:'2026-09-01'}
];
export const roomInvitations:RoomInvitation[]=[{id:'inv-1',roomId:'room-grad',token:'lf_8Xv2Km9Qa4Np7Rt3',code:'GRAD-26A9',expiresAt:'2026-12-31T14:59:59Z',maxUses:10,usedCount:3}];
export const announcements:Announcement[]=[{id:'an-1',roomId:'room-grad',authorId:'prof-1',title:'11월 연구실 세미나 안내',body:'이번 주 목요일 오후 4시에 공학관 402호에서 진행합니다.',createdAt:'2026-11-01'}];
export const feedback:Feedback[]=[{id:'fb-1',roomId:'room-grad',studentId:'student-1',professorId:'prof-1',body:'실험 비교표에 저조도 조건을 추가해 주세요.',createdAt:'2026-11-02'}];
