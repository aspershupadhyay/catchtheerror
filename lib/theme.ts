// Applies a saved light/dark choice to <html> before the first paint. Inlined in the layout's <head>; the build's CSP
// step hashes it like every other inline script. Kept here, not in the client component, so the server can read it.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
