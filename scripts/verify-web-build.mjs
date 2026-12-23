import {access,readFile} from 'node:fs/promises';
const required=['dist/index.html','dist/app.html','dist/robots.txt','dist/sitemap.xml','dist/favicon.svg'];
await Promise.all(required.map(access));
const [html,robots,map]=await Promise.all(['dist/index.html','dist/robots.txt','dist/sitemap.xml'].map(p=>readFile(p,'utf8')));
const checks=[['title',html.includes('LABFLOW | 대학 연구실 프로젝트·과제·연구노트 관리')],['description',html.includes('교수와 학생을 위한 대학 연구실 관리 서비스')],['robots sitemap',robots.includes('Sitemap:')],['sitemap URL',/<loc>https?:\/\//.test(map)]];
for(const [name,ok] of checks){if(!ok)throw new Error(`Web verification failed: ${name}`);}
console.log(`Web build verified: ${required.length} files, ${checks.length} SEO checks`);
