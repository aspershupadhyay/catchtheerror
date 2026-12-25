import type { ComponentProps } from "react";

// The site's link: an ordinary one, in the page's HTML for anybody and anything that reads it. Next's own link would ask for each page's data
// in files that Cloudflare can only serve by running our Worker, and that's what's billed. components/navigator.ts turns a press on one
// of these into a page change in place, from a file that's already here.
export default function Link({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  return <a href={href} {...rest} />;
}
