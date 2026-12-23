import { describe, expect, it } from 'vitest';
import { generateMockReport } from './report';
describe('generateMockReport',()=>{ it('출처와 확인 필요 표시를 보존한다',()=>{ const text=generateMockReport('주간 보고서',[{id:'1',projectId:'p',title:'기록',date:'2026-11-01',content:'실험',result:'',issue:'',nextPlan:'',author:'연구원'}]); expect(text).toContain('기록(2026-11-01)'); expect(text).toContain('확인 필요'); }); });
