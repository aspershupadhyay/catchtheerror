import data from "@/content/site.json";

// Everything the site says about itself outside a lesson: its name, channels, the menu, the footer and the lesson
// every "start" button points to. It lives in content/site.json so the studio (and Claude, through the MCP server)
// can change it like any other content. Counts beside menu and footer links are worked out from the library.

type Link = { href: string; label: string; count?: string; hint?: string };

export const SITE = data.site;

/** The lesson every "start" button points to. */
export const START_LESSON = data.startLesson;

export const CHANNELS = [
  { name: "YouTube", handle: SITE.youtube.handle, href: SITE.youtube.href, follow: SITE.youtube.subscribe, action: "Subscribe" },
  { name: "Instagram", handle: SITE.instagram.handle, href: SITE.instagram.href, follow: SITE.instagram.href, action: "Follow" },
] as const;

/** The places in the menu. `count` names a number the menu shows beside the label, worked out from the library. */
export const NAV: readonly Link[] = data.nav;

/** The footer's words and its lists of links. */
export const FOOTER: {
  signoff: string;
  note: string;
  channels: string;
  library: readonly Link[];
  house: readonly Link[];
  legal: readonly Link[];
  promise: string;
} = data.footer;

export const absolute = (path = "/") => new URL(path, SITE.url).toString();
