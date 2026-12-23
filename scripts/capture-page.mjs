import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const [url,output,scrollY='0',height='1000']=process.argv.slice(2);
if(!url||!output)throw new Error('Usage: node scripts/capture-page.mjs <url> <output>');
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port=9333+Math.floor(Math.random()*400);
const profile=join(tmpdir(),'labflow-capture-profile-'+port);
await mkdir(profile,{recursive:true});
const child=spawn(chrome,[`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars','--window-size=1440,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let target;
for(let i=0;i<50;i++){try{const list=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json());target=list.find(x=>x.type==='page');if(target)break}catch{}await sleep(100)}
if(!target){child.kill();throw new Error('Chrome debugging target not available')}
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
let seq=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
const send=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;pending.set(id,m=>m.error?fail(new Error(m.error.message)):ok(m.result));ws.send(JSON.stringify({id,method,params}))});
await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:Number(height),deviceScaleFactor:1,mobile:false});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await send('Page.navigate',{url});await sleep(4500);
if(Number(scrollY)>0){await send('Runtime.evaluate',{expression:`window.scrollTo(0,${Number(scrollY)})`});await sleep(700)}
const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
await import('node:fs/promises').then(fs=>fs.writeFile(output,Buffer.from(shot.data,'base64')));
ws.close();child.kill();
