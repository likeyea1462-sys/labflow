import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';

const root=join(process.cwd(),'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.ttf':'font/ttf'};
createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file=join(root,normalize(pathname).replace(/^[/\\]+/,''));
 try{if((await stat(file)).isDirectory())file=join(file,'index.html')}catch{file=join(root,'index.html')}
 try{const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body)}catch{res.writeHead(404);res.end('Not found')}
}).listen(8088,'127.0.0.1',()=>console.log('LABFLOW preview: http://127.0.0.1:8088'));
