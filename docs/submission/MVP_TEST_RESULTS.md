# LABFLOW MVP 테스트 결과

검증일: 2026-11-09 (Asia/Seoul)

| 기능 | 검증 방법 | 결과 | 근거 |
|---|---|---|---|
| 교수 로그인 | 데모 교수 계정으로 역할별 홈 진입 | 정상 동작 | `professor_dashboard.png` |
| 학생 로그인 | 데모 학생 계정으로 역할별 홈 진입 | 정상 동작 | `student_dashboard.png` |
| 방 생성·목록 | 교수 권한 저장 액션 및 방 화면 확인 | 정상 동작 | 단위 테스트, `room_management.png` |
| 초대 코드 가입 | 만료·취소·횟수·중복 가입 검증 | 정상 동작 | access/workflow 테스트, `invite.png` |
| 교수 업무 배정 | 교수만 복수 학생에게 배정 가능 | 정상 동작 | workflow 테스트, `task_assignment.png` |
| 학생 업무 조회 | 사용자 ID 기준 개인과제 필터 | 정상 동작 | `student_tasks.png` |
| 학생 진행률 변경 | 담당 학생의 0~100% 저장 | 정상 동작 | progress 테스트, `task_progress_comments.png` |
| 교수 진행률 변경 차단 | 교수 ID로 변경 액션 호출 | 정상 동작 | progress 권한 테스트 |
| 타 학생 변경 차단 | 학생 B가 학생 A 업무 변경 시도 | 정상 동작 | progress 권한 테스트 |
| 댓글·답글 | 작성자, 시간, 답글 및 본인 수정·삭제 | 정상 동작 | `comments.png` |
| 완료 요청·교수 승인 | 학생 100% 제출 후 교수 승인 | 정상 동작 | review 테스트 |
| 연구과제 조회·관리 | 역할별 과제 목록 및 교수 수정 | 정상 동작 | project-progress 테스트, `projects.png` |
| 일정 조회·등록 | 캘린더와 일정 저장 액션 확인 | 정상 동작 | `calendar.png`, 타입/빌드 검증 |
| 새로고침 데이터 유지 | Zustand 로컬 영속 저장 및 계정 상태 초기화 | 부분 동작 | 데모 브라우저 안에서 유지, 운영 DB는 별도 적용 필요 |
| 실제 Supabase 원격 DB | 마이그레이션·RLS 파일 검증 | 테스트 불가 | 원격 프로젝트 인증 정보 미제공 |

## 자동 검증

- TypeScript `tsc --noEmit`: 통과
- Vitest: 6개 파일, 14개 테스트 통과
- Expo 웹 프로덕션 export: 통과
- Chrome 실제 렌더링 캡처: 통과

## 제한 사항

- 현재 `.env`는 `EXPO_PUBLIC_USE_MOCK=true`인 제출용 데모 모드입니다.
- Supabase 마이그레이션은 작성되어 있으나 원격 프로젝트에는 자동 적용하지 않았습니다.
- 이메일 발송과 푸시 알림은 향후 개발 범위입니다.
