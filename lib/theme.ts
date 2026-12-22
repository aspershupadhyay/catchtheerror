// Applies a saved light/dark choice to <html> before the first paint. Inlined in the layout's <head>; the build's CSP
// step hashes it like every other inline script. Kept here, not in the client component, so the server can read it.
//
// The second line keeps an early press on "Hatch me": on a slow phone the name can be in before the game has loaded, and
// without this the browser would send the form and lose it. The game looks for data-asked when it starts.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}
addEventListener("submit",function(e){var f=e.target;if(f.matches(".ask")&&!f.dataset.on){e.preventDefault();f.dataset.asked=""}},true)`;
