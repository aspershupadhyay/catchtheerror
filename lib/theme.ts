// Applies a saved light/dark choice to <html> before the first paint. Inlined in the layout's <head>; the build's CSP
// step hashes it like every other inline script. Kept here, not in the client component, so the server can read it.
//
// The second line keeps an early press on search: on a slow phone the button is there before the code behind it, and without this
// the press would be lost. The menu bar (components/Header.tsx) looks for data-asked when it starts.
//
// The third is for the minute after a deploy, when some of Cloudflare's servers have the new version and some still have the old one:
// a page from one can ask another for a style sheet it hasn't got. It loads the page again, up to three times in a minute, and only
// while the page is still loading, so nobody is ever thrown out of something they're reading.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
addEventListener("click",function(e){var d=document.documentElement.dataset;if(!d.ready&&e.target.closest&&e.target.closest("[data-search]"))d.asked=""},true);
(function(){var on;addEventListener("error",function(e){var t=e.target,u=t&&(t.href||t.src)||"";if(on||document.readyState==="complete"||String(u).indexOf("/_next/static/")<0)return;try{var s=sessionStorage,a=(s.getItem("again")||"0,0").split(","),n=Date.now()-a[1]<6e4?+a[0]:0;if(n>2)return;on=1;s.setItem("again",n+1+","+(n?a[1]:Date.now()));setTimeout(function(){location.reload()},700*(n+1))}catch(x){}},true)})()`;
