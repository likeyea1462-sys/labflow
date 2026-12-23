# LABFLOW MVP 제출물

- `LABFLOW_MVP_결과보고서.pdf`: A4 세로 결과보고서
- `screenshots/`: 실제 Expo 웹 앱을 Chrome에서 렌더링해 촬영한 화면
- `MVP_TEST_RESULTS.md`: 기능별 검증 결과와 제한 사항
- `report.html`: PDF 생성 원본

## 실행

```powershell
cd C:\Users\Yoon\Desktop\LABFLOW\labflow
npm.cmd install
npx.cmd expo start --web --offline
```

로그인 화면의 데모 계정을 선택하거나 비밀번호 `demo1234`를 사용합니다.

## 재검증

```powershell
npm.cmd run typecheck
npm.cmd test
npx.cmd expo export --platform web
```

운영 Supabase 연결은 `.env.example`을 참고하고 `supabase/migrations/`를 순서대로 적용해야 합니다.
