import {useState} from 'react';
import {router,useLocalSearchParams} from 'expo-router';
import {Pressable,StyleSheet,Text,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {RequireRole} from '@/components/RequireRole';
import {Screen} from '@/components/Screen';
import {Badge,Button,Card,EmptyState,ProgressBar} from '@/components/ui';
import {canReadPersonalTask} from '@/lib/access';
import {demoAccounts,useLabStore} from '@/store/useLabStore';
import {colors,radius,type} from '@/theme';

const tabs=['개요','개인과제','연구기록','포트폴리오'];
export default function StudentDetail(){
 const {id}=useLocalSearchParams<{id:string}>(); const [tab,setTab]=useState('개요'); const store=useLabStore();
 const student=demoAccounts.find(a=>a.id===id);
 if(!student)return <RequireRole allow={['professor','admin']}><Screen title="학생을 찾을 수 없습니다"/></RequireRole>;
 const tasks=store.personalTasks.filter(t=>t.ownerId===id&&!t.archivedAt&&canReadPersonalTask(store.currentUserId,store.role,t.ownerId,t.assignedBy,t.sharedWithProfessor));
 const portfolio=store.portfolio.filter(p=>p.ownerId===id&&p.isPublic);
 const completion=tasks.length?Math.round(tasks.reduce((sum,t)=>sum+t.progress,0)/tasks.length):0;
 return <RequireRole allow={['professor','admin']}><Screen title={student.name} subtitle={`${student.field} · 최근 활동 ${student.lastActive}`} headerRight={<Button title="업무 배정" icon="add" onPress={()=>router.push(`/task/edit?ownerId=${id}`)}/>}>
  <View style={s.tabs}>{tabs.map(x=><Pressable key={x} onPress={()=>setTab(x)} style={[s.tab,tab===x&&s.tabOn]}><Text style={[s.tabText,tab===x&&s.tabTextOn]}>{x}</Text></Pressable>)}</View>
  {tab==='개요'&&<><View style={s.hero}><View style={s.avatar}><Text style={s.avatarText}>{student.avatar}</Text></View><View style={{flex:1}}><Text style={s.name}>{student.name}</Text><Text style={s.heroMeta}>{student.field}</Text></View><View><Text style={s.score}>{completion}%</Text><Text style={s.scoreLabel}>평균 진행률</Text></View></View><Text style={s.section}>최근 공유 업무</Text>{tasks.slice(0,3).map(t=><TaskCard key={t.id} task={t}/>)}</>}
  {tab==='개인과제'&&(tasks.length?tasks.map(t=><TaskCard key={t.id} task={t}/>):<EmptyState title="공유된 업무가 없습니다" description="학생의 비공개 개인과제는 교수에게 표시되지 않습니다."/>)}
  {tab==='연구기록'&&store.notes.map(n=><Card key={n.id}><Text style={s.itemTitle}>{n.title}</Text><Text numberOfLines={3} style={s.body}>{n.content}</Text><Text style={s.meta}>{n.date} · 교수 공유</Text></Card>)}
  {tab==='포트폴리오'&&(portfolio.length?portfolio.map(p=><Pressable key={p.id} onPress={()=>router.push(`/portfolio/${p.id}`)}><Card><Badge tone="purple">{p.category}</Badge><Text style={s.itemTitle}>{p.title}</Text><Text style={s.body}>{p.description}</Text></Card></Pressable>):<EmptyState title="공유된 항목이 없습니다" description="비공개 포트폴리오는 교수에게 노출되지 않습니다."/>)}
 </Screen></RequireRole>;
}
function TaskCard({task}:{task:any}){const store=useLabStore();const count=store.comments.filter(c=>c.entityType==='task'&&c.entityId===task.id).length;return <Pressable onPress={()=>router.push(`/task/edit?id=${task.id}`)}><Card><View style={s.between}><View style={s.badges}><Badge tone="blue">{task.assignedBy?'교수 배정':'학생 공유'}</Badge><Badge tone={task.priority==='높음'?'orange':'gray'}>{task.priority}</Badge></View><Text style={s.progress}>{task.progress}%</Text></View><Text style={s.itemTitle}>{task.title}</Text><ProgressBar value={task.progress}/><View style={s.between}><Text style={s.meta}>{task.dueDate} · {task.status}</Text><View style={s.comments}><Ionicons name="chatbubble-outline" size={14} color={colors.primary}/><Text style={s.commentText}>댓글 {count}</Text><Ionicons name="chevron-forward" size={16} color={colors.muted}/></View></View></Card></Pressable>}
const s=StyleSheet.create({tabs:{flexDirection:'row',gap:5,backgroundColor:colors.bgElevated,padding:4,borderRadius:radius.md},tab:{paddingVertical:10,paddingHorizontal:14,borderRadius:11},tabOn:{backgroundColor:'white'},tabText:{...type.caption,color:colors.muted,fontWeight:'700'},tabTextOn:{color:colors.primary},hero:{flexDirection:'row',alignItems:'center',gap:14,backgroundColor:colors.navy,borderRadius:radius.xl,padding:22},avatar:{width:56,height:56,borderRadius:19,backgroundColor:'rgba(255,255,255,.14)',alignItems:'center',justifyContent:'center'},avatarText:{fontSize:20,fontWeight:'900',color:'white'},name:{...type.heading,color:'white'},heroMeta:{...type.caption,color:'#AFC0D8'},score:{fontSize:24,fontWeight:'900',color:'white',textAlign:'right'},scoreLabel:{...type.micro,color:'#AFC0D8'},section:{...type.heading,color:colors.text},between:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},badges:{flexDirection:'row',gap:5},progress:{fontWeight:'900',color:colors.primary},itemTitle:{...type.subheading,color:colors.text},body:{...type.body,color:colors.textSoft},meta:{...type.caption,color:colors.muted},comments:{flexDirection:'row',alignItems:'center',gap:4},commentText:{...type.caption,color:colors.primary,fontWeight:'700'}});
