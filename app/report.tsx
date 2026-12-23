import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Badge, Button, Card } from '@/components/ui';
import { generateMockReport } from '@/lib/report';
import { projects, useLabStore } from '@/store/useLabStore';
import { colors } from '@/theme';

export default function Report() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  const project = projects.find((item) => item.id === (projectId || projects[0].id))!;
  // Zustand 5 selectors must return a stable reference. Filtering happens after subscription.
  const allNotes = useLabStore((state) => state.notes);
  const notes = useMemo(
    () => allNotes.filter((note) => note.projectId === project.id),
    [allNotes, project.id],
  );
  const [report, setReport] = useState('');
  const generated = useMemo(
    () => generateMockReport(`${project.title} 주간 연구 진행 보고서`, notes),
    [project.title, notes],
  );

  return <Screen title="AI 보고서 초안" subtitle="모의 생성 모드 · 원본 기록만 근거로 사용합니다.">
    <Card><Badge tone="orange">MOCK AI</Badge><Text style={s.title}>{project.title}</Text><Text style={s.body}>참고 연구기록 {notes.length}건 · 주간 진행 보고서</Text><Button title="근거 기반 초안 생성" onPress={() => setReport(generated)}/></Card>
    {report ? <><Card><ScrollView style={{ maxHeight: 500 }}><Text style={s.report}>{report}</Text></ScrollView></Card><View style={{ gap: 8 }}><Button title="교수 검토 요청" onPress={() => Alert.alert('검토 요청 완료', '모의 알림이 생성되었습니다.')}/><Button secondary title="초안 다시 생성" onPress={() => setReport(generated)}/></View></> : <Card><Text style={s.empty}>생성 버튼을 누르면 선택한 연구기록만 사용해 초안을 만듭니다. 근거 없는 값은 ‘확인 필요’로 표시됩니다.</Text></Card>}
  </Screen>;
}
const s=StyleSheet.create({title:{fontSize:17,fontWeight:'800',color:colors.text},body:{color:colors.muted},report:{color:colors.text,lineHeight:22,fontSize:14},empty:{color:colors.muted,lineHeight:22,textAlign:'center'}});
