import { Redirect, Tabs } from 'expo-router';
import { useLabStore } from '@/store/useLabStore';
import { PremiumTabBar } from '@/components/PremiumTabBar';
export default function TabsLayout(){const signedIn=useLabStore(s=>s.signedIn);const professor=useLabStore(s=>s.role==='professor');if(!signedIn)return <Redirect href="/login"/>;return <Tabs tabBar={(props)=><PremiumTabBar {...props}/>} screenOptions={{headerShown:false}}>
  <Tabs.Screen name="index" options={{title:'홈'}}/>
  <Tabs.Screen name="students" options={{title:'학생관리',href:professor?undefined:null}}/>
  <Tabs.Screen name="projects" options={{title:'연구과제'}}/>
  <Tabs.Screen name="tasks" options={{title:'개인과제',href:professor?null:undefined}}/>
  <Tabs.Screen name="schedule" options={{title:'일정'}}/>
  <Tabs.Screen name="more" options={{title:'마이페이지'}}/>
  <Tabs.Screen name="notes" options={{href:null}}/>
  <Tabs.Screen name="rooms" options={{href:null}}/>
</Tabs>}
