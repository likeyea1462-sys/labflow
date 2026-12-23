import { Note } from '../types';
export function generateMockReport(title:string, notes:Note[]) {
  const verification = notes.filter(n=>!n.result.trim()).length;
  return `# ${title}\n\n## 연구 개요\n선택한 기간의 연구기록 ${notes.length}건을 바탕으로 작성한 초안입니다.\n\n## 주요 진행 내용\n${notes.map(n=>`- ${n.date} · ${n.title}: ${n.content}`).join('\n')}\n\n## 실험 결과\n${notes.map(n=>`- ${n.result || '확인 필요'}`).join('\n')}\n\n## 문제점 및 대응\n${notes.map(n=>`- ${n.issue || '확인 필요'} → ${n.nextPlan || '확인 필요'}`).join('\n')}\n\n## 다음 계획\n원본 연구기록을 검토한 후 담당 교수의 승인을 요청합니다.\n\n> 출처: ${notes.map(n=>`${n.title}(${n.date})`).join(', ')}${verification ? `\n> 결과가 비어 있는 기록 ${verification}건은 확인이 필요합니다.` : ''}`;
}
