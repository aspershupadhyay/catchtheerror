const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const io=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},out=x=>1-Math.pow(1-clamp(x),4),seg=(t,a,d,e=out)=>e(clamp((t-a)/d));
// a spring that settles once: weight without cartoon bounce
const spr=x=>x<=0?0:1-Math.exp(-6.5*x)*Math.cos(5.2*x);
const ui=(id,t)=>{const w=$('#'+id).contentWindow;w.seek&&w.seek(t)};
const show=(s,on)=>$(s).style.visibility=on?'visible':'hidden',tf=(s,v)=>$(s).style.transform=v;
