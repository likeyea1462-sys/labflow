import {useState} from 'react';
import {router,useLocalSearchParams} from 'expo-router';
import {Alert,Pressable,StyleSheet,Text,View} from 'react-native';
import {Screen} from '@/components/Screen';
import {CommentThread} from '@/components/CommentThread';
import {Badge,Button,Card,Field,ProgressBar,SectionTitle} from '@/components/ui';
import {useLabStore} from '@/store/useLabStore';
import {colors,radius,type} from '@/theme';

export default function ProjectDetail(){
 const {id}=useLocalSearchParams<{id:string}>(); const store=useLabStore(); const project=store.projects.find(p=>p.id===id);
 const [progress,setProgress]=useState(String(project?.progress??0)),[message,setMessage]=useState('');
 if(!project)return <Screen title="과제를 찾을 수 없습니다"><Button title="돌아가기" onPress={()=>router.back()}/></Screen>;
 const value=Math.max(0,Math.min(100,Number(progress)||0));
 const notes=store.notes.filter(n=>n.projectId===id),tasks=store.personalTasks.filter(t=>t.projectId===id&&!t.archivedAt),history=store.progressHistory.filter(h=>h.entityType==='project'&&h.entityId===id);
 const saveProgress=()=>{const result=store.updateProject(project.id,{progress:value,status:value===100?'완료':value===0?'계획':'진행 중'},store.currentUserId);if(!result.ok){Alert.alert('저장 실패',result.error);return}setProgress(String(value));setMessage(`연구과제 진행률이 ${value}%로 저장되었습니다.`)};
 return <Screen title={project.title} subtitle={`${project.lead} · ${project.members}명 참여`}>
  <View style={s.actions}>{store.role==='professor'&&<Button title="업무 등록 · 자동 배정" onPress={()=>router.push(`/project/workflow?projectId=${id}`)}/>}<Button title="연구기록 작성" onPress={()=>router.push(`/note/new?projectId=${id}`)}/><Button secondary title="AI 보고서" onPress={()=>router.push(`/report?projectId=${id}`)}/></View>
  <Card><View style={s.between}><Badge tone={project.status==='완료'?'green':'blue'}>{project.status}</Badge><Text style={s.percent}>{project.progress}%</Text></View><Text style={s.desc}>{project.description}</Text><ProgressBar value={project.progress}/>
   {store.role==='professor'?<><Text style={s.label}>빠른 진행률 선택</Text><View style={s.presets}>{[0,25,50,75,100].map(n=><Pressable key={n} onPress={()=>setProgress(String(n))} style={[s.preset,value===n&&s.presetOn]}><Text style={[s.presetText,value===n&&s.presetTextOn]}>{n}%</Text></Pressable>)}</View><Field label="직접 입력 · 0~100" value={progress} onChangeText={text=>setProgress(text.replace(/[^0-9]/g,'').slice(0,3))} keyboardType="number-pad"/><ProgressBar value={value}/><Button title={`진행률 ${value}% 저장`} icon="trending-up" onPress={saveProgress}/></>:<View style={s.readonly}><Text style={s.readonlyTitle}>진행률 읽기 전용</Text><Text style={s.readonlyText}>연구과제 전체 진행률은 담당 교수 또는 과제 관리자만 변경할 수 있습니다.</Text></View>}
   {message&&<Text style={s.success}>{message}</Text>}
  </Card>
  {store.role==='professor'&&history.length>0&&<Card><Text style={s.item}>진행률 변경 이력</Text>{history.map(h=><View key={h.id} style={s.history}><Text style={s.historyValue}>{h.previousValue}% → {h.value}%</Text><Text style={s.meta}>{new Date(h.createdAt).toLocaleString('ko-KR')}</Text></View>)}</Card>}
  <SectionTitle>연결된 개인과제</SectionTitle>{tasks.map(task=><Pressable key={task.id} onPress={()=>router.push(`/task/edit?id=${task.id}`)}><Card><View style={s.between}><Text style={s.item}>{task.title}</Text><Text style={s.percent}>{task.progress}%</Text></View><ProgressBar value={task.progress}/><Text style={s.meta}>{task.dueDate} 마감 · {task.status}</Text></Card></Pressable>)}
  <SectionTitle>최근 연구기록</SectionTitle>{notes.map(note=><Card key={note.id}><Text style={s.item}>{note.title}</Text><Text style={s.meta}>{note.date} · {note.author}</Text><Text numberOfLines={2} style={s.desc}>{note.result||'결과 확인 필요'}</Text></Card>)}
  <CommentThread entityType="project" entityId={project.id} notifyUserIds={store.roomMembers.filter(m=>m.roomId===store.activeRoomId).map(m=>m.userId)}/>
 </Screen>;
}
const s=StyleSheet.create({actions:{gap:8},between:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},percent:{fontWeight:'900',color:colors.primary},desc:{...type.body,color:colors.muted},label:{...type.caption,fontWeight:'800',color:colors.text},presets:{flexDirection:'row',gap:6},preset:{flex:1,paddingVertical:9,borderRadius:10,backgroundColor:colors.bgElevated,alignItems:'center'},presetOn:{backgroundColor:colors.primarySoft,borderWidth:1,borderColor:colors.primary},presetText:{...type.micro,color:colors.muted},presetTextOn:{color:colors.primary},readonly:{backgroundColor:colors.surfaceMuted,borderRadius:radius.md,padding:14},readonlyTitle:{...type.caption,fontWeight:'800',color:colors.text},readonlyText:{...type.caption,color:colors.muted,marginTop:3},success:{...type.caption,color:colors.success,fontWeight:'700'},item:{...type.bodyStrong,color:colors.text},meta:{...type.caption,color:colors.muted},history:{flexDirection:'row',justifyContent:'space-between',paddingVertical:7,borderBottomWidth:1,borderBottomColor:colors.line},historyValue:{...type.caption,fontWeight:'800',color:colors.primary}});
