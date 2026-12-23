// Applies a saved light/dark choice to <html> before the first paint. Inlined in the layout's <head>; the build's CSP
// step hashes it like every other inline script. Kept here, not in the client component, so the server can read it.
//
// The second line keeps an early press on search: on a slow phone the button is there before the code behind it, and without this
// the press would be lost. The menu bar (components/Header.tsx) looks for data-asked when it starts.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
addEventListener("click",function(e){var d=document.documentElement.dataset;if(!d.ready&&e.target.closest&&e.target.closest("[data-search]"))d.asked=""},true)`;
