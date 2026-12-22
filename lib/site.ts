import data from "@/content/site.json";

// Everything the site says about itself outside a lesson: its name, channels, the menu, the footer and the lesson
// every "start" button points to. It lives in content/site.json so the studio (and Claude, through the MCP server)
// can change it like any other content.

type Link = { href: string; label: string };

export const SITE = data.site;

/** The lesson every "start" button points to. */
export const START_LESSON = data.startLesson;

export const CHANNELS = [
  { name: "YouTube", handle: SITE.youtube.handle, href: SITE.youtube.href, follow: SITE.youtube.subscribe, action: "Subscribe" },
  { name: "Instagram", handle: SITE.instagram.handle, href: SITE.instagram.href, follow: SITE.instagram.href, action: "Follow" },
] as const;

/** The places in the menu. */
export const NAV: readonly Link[] = data.nav;

/** The bottom of every page: who we are, everywhere else to go, and the small print. */
export const FOOTER: { note: string; links: readonly Link[]; fine: string } = data.footer;

export const absolute = (path = "/") => new URL(path, SITE.url).toString();
