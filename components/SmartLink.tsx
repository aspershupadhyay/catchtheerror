import type { ComponentProps } from "react";

// The site's link: an ordinary one. Every page is a file, and Cloudflare serves files for nothing, any number of them. Next's own
// link asks for a page's data instead, in files whose names Cloudflare can only serve by running our Worker, and that's what's
// billed. A visit to the home page was ten of those.
//
// A page still opens at once: the browser gets it ready while you point at its link (SPECULATION in lib/ahead.ts).
export default function Link({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  return <a href={href} {...rest} />;
}
