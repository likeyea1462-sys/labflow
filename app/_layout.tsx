import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {SupabaseSync} from '@/components/SupabaseSync';
const client=new QueryClient();
export default function RootLayout(){return <SafeAreaProvider><QueryClientProvider client={client}><SupabaseSync/><StatusBar style="dark"/><Stack screenOptions={{headerShown:false}}/></QueryClientProvider></SafeAreaProvider>}
