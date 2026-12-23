const raw=process.argv[2]||process.env.EXPO_PUBLIC_SITE_URL;
if(!raw)throw new Error('Usage: npm run verify:deployment -- https://your-site.vercel.app');
const base=new URL(raw).origin;
const checks=[
  ['landing','/','text/html',r=>r.includes('LABFLOW | 대학 연구실 프로젝트·과제·연구노트 관리')],
  ['robots','/robots.txt','text/plain',r=>r.includes(`Sitemap: ${base}/sitemap.xml`)],
  ['sitemap','/sitemap.xml','application/xml',r=>r.includes(`<loc>${base}/</loc>`)],
  ['app route','/login','text/html',r=>r.includes('expo-root')||r.includes('/_expo/static/js/web/')],
];
for(const [name,path,type,validate] of checks){
  const response=await fetch(base+path,{redirect:'follow'});
  const body=await response.text();
  const contentType=response.headers.get('content-type')||'';
  if(!response.ok)throw new Error(`${name} failed: ${path} returned ${response.status}`);
  if(!contentType.includes(type))throw new Error(`${name} failed: expected ${type}, received ${contentType}`);
  if(!validate(body))throw new Error(`${name} failed: unexpected response body`);
  console.log(`OK ${response.status} ${path} (${contentType})`);
}
console.log(`Deployment verified: ${base}`);
