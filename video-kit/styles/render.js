// node render.js <field|board|data> <out.mp4> [t1,t2 stills into out dir]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=path.join(__dirname,'..'),ty={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'};
(async()=>{const [n,o,st]=process.argv.slice(2),FPS=30;const sv=http.createServer((q,r)=>{const f=path.join(root,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':ty[path.extname(f)]||'x'});r.end(b)})}).listen(0);
const b=await chromium.launch(),mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',n,e.message));await p.goto(`http://localhost:${sv.address().port}/styles/${n}.html`,{waitUntil:'networkidle'});await p.evaluate(()=>{seek(0);return document.fonts.ready});await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));return p};
if(st){const p=await mk();fs.mkdirSync(o,{recursive:true});for(const t of st.split(',')){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${o}/${n}-${(+t).toFixed(2)}.png`})}}
else{const ps=[await mk(),await mk()],N=Math.round(FPS*await ps[0].evaluate(()=>DUR)),ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',o]);const buf={};let i=0,k=0;
await Promise.all(ps.map(async p=>{while(i<N){const f=i++;await p.evaluate(t=>seek(t),f/FPS);buf[f]=await p.screenshot({type:'jpeg',quality:97});while(buf[k]){ff.stdin.write(buf[k]);delete buf[k++]}}}));ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(n,N,'frames')}
await b.close();sv.close()})()
