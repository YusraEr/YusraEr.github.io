import {createRequire} from 'module';const {chromium}=createRequire('/private/tmp/claude-501/s/597451905560/scratchpad/cap/')('playwright-core');
import http from 'http';import fs from 'fs';
const s=http.createServer((q,a)=>{const f='.'+(q.url.split('?')[0]=='/'?'/index.html':q.url.split('?')[0]);try{const d=fs.readFileSync(f);a.setHeader('content-type',f.endsWith('js')?'text/javascript':f.endsWith('html')?'text/html':'application/octet-stream');a.end(d)}catch{a.statusCode=404;a.end()}}).listen(0);
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle='+(process.env.ANGLE||'metal'),'--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-webgpu']});
const p=await b.newPage({viewport:{width:+(process.argv[4]||1280),height:+(process.argv[5]||720)}});p.on('pageerror',async e=>{console.log('ERR',e.message);await b.close();process.exit(1)});
p.on('console',m=>m.type()=='error'&&!/404/.test(m.text())&&console.log('CON',m.text().slice(0,400)));await p.goto(`http://localhost:${s.address().port}/set.html?${process.argv[3]||''}`);
const end=Date.now()+170000;while(Date.now()<end&&!await p.evaluate(()=>window.DONE))await p.waitForTimeout(400);
console.log('samples',await p.evaluate(()=>[window.S,window.DONE,window.T1,window.BK]));await p.screenshot({path:process.argv[2]});await b.close();s.close();
