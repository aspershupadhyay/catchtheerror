// Every screen is a pure function of time: window.seek(t) draws the frame at t seconds.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p;
const ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},out=x=>1-Math.pow(1-clamp(x),4);
const seg=(t,a,d,e=out)=>e(clamp((t-a)/d)),$=s=>document.querySelector(s);
const CURSOR=`<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2v20.5l5.2-4.8 3.6 8.2 4-1.8-3.6-8H19z" fill="#161616" stroke="#fdfdfd" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
