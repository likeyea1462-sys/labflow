import { createClient } from '@supabase/supabase-js';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL; const key=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const isMockMode=process.env.EXPO_PUBLIC_USE_MOCK!=='false'||!url||!key;
export const supabase=!isMockMode?createClient(url!,key!,{auth:{persistSession:true,autoRefreshToken:true}}):null;
