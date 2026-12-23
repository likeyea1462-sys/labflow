import {PropsWithChildren,useEffect,useRef} from 'react';
import {Animated,KeyboardAvoidingView,Platform,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router,usePathname} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {colors,radius,space,type} from '../theme';

const rootPaths=new Set(['/','/login','/invite','/projects','/tasks','/schedule','/more','/students','/rooms','/notes']);

export function AppHeader({title,subtitle,right,onBack}:{title:string;subtitle?:string;right?:React.ReactNode;onBack?:()=>void}){
 return <View style={s.header}>
  {onBack&&<Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={10} onPress={onBack} style={({pressed})=>[s.back,pressed&&s.backPressed]}><Ionicons name="chevron-back" size={23} color={colors.text}/></Pressable>}
  <View style={s.headerCopy}><Text style={s.title}>{title}</Text>{subtitle&&<Text numberOfLines={2} style={s.subtitle}>{subtitle}</Text>}</View>{right}
 </View>;
}

export function Screen({title,subtitle,headerRight,showBack,children}:PropsWithChildren<{title:string;subtitle?:string;headerRight?:React.ReactNode;showBack?:boolean}>){
 const {width}=useWindowDimensions(),path=usePathname(),withSidebar=width>=900&&!['/login','/invite'].includes(path);
 const shouldShowBack=showBack??!rootPaths.has(path);
 const goBack=()=>router.canGoBack()?router.back():router.replace('/(tabs)');
 const opacity=useRef(new Animated.Value(0)).current,translate=useRef(new Animated.Value(7)).current;
 useEffect(()=>{Animated.parallel([Animated.timing(opacity,{toValue:1,duration:240,useNativeDriver:true}),Animated.timing(translate,{toValue:0,duration:280,useNativeDriver:true})]).start()},[opacity,translate]);
 return <SafeAreaView edges={['top']} style={s.safe}><KeyboardAvoidingView style={s.flex} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={[s.content,withSidebar&&s.desktop]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><Animated.View style={[s.inner,width>=1100&&s.wide,{opacity,transform:[{translateY:translate}]}]}><AppHeader title={title} subtitle={subtitle} right={headerRight} onBack={shouldShowBack?goBack:undefined}/>{children}</Animated.View></ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:colors.bg},flex:{flex:1},content:{paddingHorizontal:space.lg,paddingTop:space.sm,paddingBottom:122},desktop:{paddingLeft:298,paddingRight:40,paddingTop:28,paddingBottom:48},inner:{gap:space.lg,width:'100%'},wide:{maxWidth:1180,alignSelf:'center'},header:{minHeight:64,flexDirection:'row',alignItems:'center',gap:12,paddingBottom:2},back:{width:42,height:42,borderRadius:radius.md,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,alignItems:'center',justifyContent:'center'},backPressed:{opacity:.65,transform:[{scale:.95}]},headerCopy:{flex:1},title:{...type.title,color:colors.text},subtitle:{...type.caption,color:colors.muted,marginTop:4,maxWidth:520}});
