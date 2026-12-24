// node shoot.js <screen> <out dir> <scale> [fps] [seconds] | [t1,t2 for stills]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const SIZE={chat:[393,852],article:[1440,900],dashboard:[1600,900]};
(async()=>{const [s,dir,k,fps,secs]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});const b=await chromium.launch();
const mk=async()=>{const p=await b.newPage({viewport:{width:SIZE[s][0],height:SIZE[s][1]},deviceScaleFactor:+k});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,s+'.html'));await p.evaluate(()=>document.fonts.ready);return p};
const T=String(fps).includes(',')||!secs?String(fps).split(',').map(Number):Array.from({length:Math.round(fps*secs)},(_,i)=>i/fps);
let i=0;await Promise.all([0,1,2].map(async()=>{const p=await mk();while(i<T.length){const f=i++;await p.evaluate(t=>seek(t),T[f]);await p.screenshot({path:path.join(dir,String(f).padStart(4,'0')+'.png')});}}));await b.close()})()
