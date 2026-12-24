// Applies a saved light/dark choice to <html> before the first paint. Inlined in the layout's <head>; the build's CSP
// step hashes it like every other inline script. Kept here, not in the client component, so the server can read it.
//
// The second part keeps an early press on search, on the button or on the keyboard: on a slow phone they're there before the code behind them,
// and without this the press would be lost. Only on a page that has search, which the studio doesn't, and never while somebody is typing. The menu bar (components/Header.tsx) looks for data-asked when it starts.
//
// The last is for the minute after a deploy, when some of Cloudflare's servers have the new version and some still have the old one:
// a page from one can ask another for a style sheet it hasn't got. It loads the page again, up to three times in a minute, and only
// while the page is still loading, so nobody is ever thrown out of something they're reading.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
(function(){var d=document.documentElement.dataset;function ask(e){if(d.ready!==undefined)return;d.asked="";e.preventDefault()}
addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-search]"))ask(e)},true);
addEventListener("keydown",function(e){var t=e.target;if((e.key==="/"&&!(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||e.key==="k"&&(e.metaKey||e.ctrlKey))&&document.querySelector("[data-search]"))ask(e)},true)})();
(function(){var on;addEventListener("error",function(e){var t=e.target,u=t&&(t.href||t.src)||"";if(on||document.readyState==="complete"||String(u).indexOf("/_next/static/")<0)return;try{var s=sessionStorage,a=(s.getItem("again")||"0,0").split(","),n=Date.now()-a[1]<6e4?+a[0]:0;if(n>2)return;on=1;s.setItem("again",n+1+","+(n?a[1]:Date.now()));setTimeout(function(){location.reload()},700*(n+1))}catch(x){}},true)})()`;
