import {router} from 'expo-router';
import Head from 'expo-router/head';
import {Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';

const features=[
 ['연구 프로젝트 관리','연구실의 프로젝트, 담당 학생, 진행률과 마감 일정을 한곳에서 관리합니다.'],
 ['연구 과제·연구노트','개인 과제 배정부터 연구 기록, 피드백, 보고서 검토까지 흐름을 연결합니다.'],
 ['연구실 일정·성과 관리','회의, 학회, 장비 예약과 연구 성과·포트폴리오를 구성원과 공유합니다.'],
];
export default function Landing(){
 const wide=useWindowDimensions().width>=820;
 const siteUrl=process.env.EXPO_PUBLIC_SITE_URL||'http://localhost:8088';
 const verification=process.env.EXPO_PUBLIC_GOOGLE_SITE_VERIFICATION;
 return <><Head>
  <title>LABFLOW | 대학 연구실 프로젝트·과제·연구노트 관리</title>
  <meta name="description" content="LABFLOW는 교수와 학생을 위한 대학 연구실 관리 서비스입니다. 연구 프로젝트, 과제, 연구노트, 일정, 장비 예약과 성과를 한곳에서 관리하세요."/>
  <meta name="keywords" content="연구실 관리,연구 프로젝트 관리,연구 과제 관리,연구노트,대학원생 일정 관리,LABFLOW"/>
  <meta name="robots" content="index,follow,max-image-preview:large"/><link rel="canonical" href={siteUrl}/><link rel="icon" href="/favicon.svg" type="image/svg+xml"/>
  <meta property="og:type" content="website"/><meta property="og:locale" content="ko_KR"/>
  <meta property="og:title" content="LABFLOW | 대학 연구실 프로젝트·과제·연구노트 관리"/>
  <meta property="og:description" content="교수와 학생의 연구 프로젝트, 과제, 연구노트, 일정과 성과를 한곳에서 관리하세요."/>
  <meta property="og:url" content={siteUrl}/>{verification?<meta name="google-site-verification" content={verification}/>:null}
  <script type="application/ld+json">{JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:'LABFLOW',applicationCategory:'BusinessApplication',operatingSystem:'Web',inLanguage:'ko-KR',description:'교수와 학생을 위한 대학 연구실 프로젝트·과제·연구노트 통합 관리 서비스',url:siteUrl})}</script>
 </Head><ScrollView style={s.page} contentContainerStyle={s.content}>
  <View style={s.nav}><View style={s.logo}><Text style={s.logoLetter}>L</Text></View><Text style={s.brand}>LABFLOW</Text><Pressable accessibilityRole="link" onPress={()=>router.push('/login')}><Text style={s.loginLink}>로그인</Text></Pressable></View>
  <View style={[s.hero,wide&&s.heroWide]}><View style={s.heroCopy}><Text style={s.eyebrow}>RESEARCH WORKFLOW PLATFORM</Text><Text accessibilityRole="header" style={[s.title,wide&&s.titleWide]}>연구실의 프로젝트와{`\n`}연구 기록을 하나의 흐름으로</Text><Text style={s.lead}>LABFLOW는 교수와 대학원생이 연구 과제, 연구노트, 일정, 장비 예약과 성과를 함께 관리하는 연구실 협업 서비스입니다.</Text><Pressable style={s.cta} onPress={()=>router.push('/login')}><Text style={s.ctaText}>LABFLOW 시작하기</Text></Pressable></View><View style={s.summary}><Text style={s.summaryLabel}>한눈에 보는 연구 흐름</Text>{['프로젝트 진행 현황','개인 과제와 피드백','연구노트와 보고서','일정·장비·연구 성과'].map((item,i)=><View key={item} style={s.summaryRow}><Text style={s.number}>0{i+1}</Text><Text style={s.summaryText}>{item}</Text></View>)}</View></View>
  <View style={s.section}><Text style={s.sectionKicker}>왜 LABFLOW인가요?</Text><Text accessibilityRole="header" style={s.sectionTitle}>분산된 연구실 업무를 연결합니다</Text><View style={[s.cards,wide&&s.cardsWide]}>{features.map(([title,body])=><View key={title} style={s.card}><Text style={s.cardTitle}>{title}</Text><Text style={s.cardBody}>{body}</Text></View>)}</View></View>
  <View style={s.audience}><Text style={s.audienceTitle}>교수와 학생, 각자의 화면에서 같은 연구 흐름을 봅니다.</Text><Text style={s.audienceBody}>교수는 연구실 전체의 과제와 성과를 검토하고, 학생은 오늘 할 일과 연구 기록에 집중할 수 있습니다. 기존 Supabase 인증과 역할별 접근 제어를 그대로 사용합니다.</Text></View>
  <View style={s.footer}><Text style={s.footerBrand}>LABFLOW</Text><Text style={s.footerText}>대학 연구실 프로젝트·과제·연구노트 관리 서비스</Text></View>
 </ScrollView></>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F9FC'},content:{minHeight:'100%'},nav:{height:76,paddingHorizontal:'6%',flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#E3E8F0',backgroundColor:'#FFF'},logo:{width:36,height:36,borderRadius:11,backgroundColor:'#3157D5',alignItems:'center',justifyContent:'center'},logoLetter:{color:'#FFF',fontWeight:'900',fontSize:20},brand:{fontWeight:'900',fontSize:18,letterSpacing:1,color:'#17233B',marginLeft:10,flex:1},loginLink:{fontWeight:'800',color:'#3157D5',padding:12},hero:{paddingHorizontal:'6%',paddingVertical:64,gap:42,maxWidth:1280,width:'100%',alignSelf:'center'},heroWide:{flexDirection:'row',alignItems:'center',paddingVertical:100},heroCopy:{flex:1},eyebrow:{fontWeight:'900',fontSize:12,letterSpacing:1.7,color:'#3157D5',marginBottom:18},title:{fontSize:38,lineHeight:49,fontWeight:'900',letterSpacing:-1.5,color:'#111B30'},titleWide:{fontSize:56,lineHeight:68},lead:{fontSize:18,lineHeight:30,color:'#526079',maxWidth:680,marginTop:24},cta:{alignSelf:'flex-start',backgroundColor:'#3157D5',borderRadius:14,paddingHorizontal:24,paddingVertical:16,marginTop:30},ctaText:{color:'#FFF',fontWeight:'900',fontSize:16},summary:{flex:.75,backgroundColor:'#17233B',borderRadius:28,padding:30},summaryLabel:{color:'#91A8F8',fontWeight:'800',marginBottom:12},summaryRow:{flexDirection:'row',alignItems:'center',borderTopWidth:1,borderTopColor:'#34415A',paddingVertical:17},number:{color:'#7895F3',fontWeight:'900',width:38},summaryText:{color:'#FFF',fontWeight:'800',fontSize:16},section:{paddingHorizontal:'6%',paddingVertical:76,maxWidth:1280,width:'100%',alignSelf:'center'},sectionKicker:{color:'#3157D5',fontWeight:'900',textAlign:'center'},sectionTitle:{fontSize:32,fontWeight:'900',color:'#17233B',textAlign:'center',marginTop:10,marginBottom:34},cards:{gap:16},cardsWide:{flexDirection:'row'},card:{flex:1,backgroundColor:'#FFF',borderRadius:20,padding:26,borderWidth:1,borderColor:'#E3E8F0'},cardTitle:{fontSize:20,fontWeight:'900',color:'#17233B'},cardBody:{fontSize:15,lineHeight:25,color:'#66738A',marginTop:12},audience:{marginHorizontal:'6%',marginBottom:76,backgroundColor:'#E9EEFF',borderRadius:24,padding:36,alignItems:'center'},audienceTitle:{fontSize:25,lineHeight:36,fontWeight:'900',color:'#17233B',textAlign:'center'},audienceBody:{fontSize:16,lineHeight:27,color:'#526079',textAlign:'center',maxWidth:820,marginTop:14},footer:{backgroundColor:'#17233B',paddingHorizontal:'6%',paddingVertical:38},footerBrand:{color:'#FFF',fontWeight:'900',fontSize:18},footerText:{color:'#AAB6CA',marginTop:6}});
