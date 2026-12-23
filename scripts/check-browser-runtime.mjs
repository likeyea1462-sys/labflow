import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const [url]=process.argv.slice(2);
if(!url)throw new Error('Usage: node scripts/check-browser-runtime.mjs <url>');
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port=9733+Math.floor(Math.random()*200);
const profile=join(tmpdir(),`labflow-runtime-${port}`);
await mkdir(profile,{recursive:true});
const child=spawn(chrome,[`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--headless=new','--disable-gpu','--no-sandbox','--window-size=1440,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let target;
 for(let i=0;i<60;i++){try{const list=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json());target=list.find(x=>x.type==='page');if(target)break}catch{}await sleep(100)}
 if(!target)throw new Error('Chrome debugging target not available');
 const ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
 let seq=0;const pending=new Map(),errors=[],consoleErrors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);else if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))consoleErrors.push(m.params)};
 const send=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;pending.set(id,m=>m.error?fail(new Error(m.error.message)):ok(m.result));ws.send(JSON.stringify({id,method,params}))});
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.navigate',{url});await sleep(6000);
 const result=await send('Runtime.evaluate',{expression:`({title:document.title,text:document.body?.innerText?.slice(0,500)||'',rootChildren:document.getElementById('root')?.childElementCount??-1,readyState:document.readyState})`,returnByValue:true});
 const summary=result.result.value;
 console.log(JSON.stringify({url,summary,errors:errors.map(x=>({text:x.text,description:x.exception?.description,url:x.url,line:x.lineNumber,column:x.columnNumber})),consoleErrors:consoleErrors.map(x=>x.args.map(a=>a.value||a.description).join(' '))},null,2));
 ws.close();
 if(errors.length||consoleErrors.length||summary.text.trim().length<20)process.exitCode=1;
}finally{child.kill()}
