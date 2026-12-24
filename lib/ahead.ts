// What the browser may get ready before it's asked for: the page behind a link, once you point at it or touch it. In browsers that can
// (Chrome, Edge), it's drawn out of sight and there when you press. The others load it when you press, with everything but the page
// itself already in their cache. Pages are files, so this costs nothing (components/SmartLink.tsx).
//
// Not the studio, which is an app of its own, and not files that aren't pages. The build's CSP step hashes it like a script.
export const SPECULATION = JSON.stringify({
  prerender: [
    {
      where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/admin*" } }, { not: { href_matches: "/admin/*" } }, { not: { href_matches: "/*\\.(md|txt|xml|json|svg|png|webmanifest)" } }, { not: { selector_matches: "[target=_blank], [download]" } }] },
      eagerness: "moderate",
    },
  ],
});
