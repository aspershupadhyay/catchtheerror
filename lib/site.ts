// Everything the site says about who we are and where to find us lives here, so a new channel is a one-line change.
export const SITE = {
  name: "Catch the Error",
  short: "Catch the Error",
  url: "https://catchtheerror.com",
  locale: "en",
  tagline: "Tech, explained until it clicks.",
  description:
    "A free library for learning how technology works. Short courses on AI, the web and software, with hands-on tools, a plain-language glossary and a source for every number.",
  youtube: {
    channelId: "UCPDS5Vb9o3zkFff8Ko-f-ng",
    handle: "@catchtheerrorr",
    href: "https://www.youtube.com/@catchtheerrorr",
    subscribe: "https://www.youtube.com/@catchtheerrorr?sub_confirmation=1",
  },
  instagram: { handle: "@catchtheerror", href: "https://www.instagram.com/catchtheerror/" },
} as const;

/** The lesson every "start" button points to. */
export const START_LESSON = "url-to-page";

export const CHANNELS = [
  { name: "YouTube", handle: SITE.youtube.handle, href: SITE.youtube.href, follow: SITE.youtube.subscribe, action: "Subscribe" },
  { name: "Instagram", handle: SITE.instagram.handle, href: SITE.instagram.href, follow: SITE.instagram.href, action: "Follow" },
] as const;

/** The places in the menu. `count` names a number the menu shows beside the label, worked out from the library. */
export const NAV = [
  { href: "/learn", label: "Courses", count: "courses", hint: "lessons" },
  { href: "/glossary", label: "Glossary", count: "terms", hint: "terms" },
  { href: "/about", label: "About", hint: "house rules" },
] as const;

/** The footer's words and its lists of links. Counts beside the links come from the library, not from here. */
export const FOOTER = {
  signoff: "Learn one thing today.",
  note: "Most lessons take under ten minutes. No account, no ads.",
  channels: "Also on · the same ideas, in under a minute",
  library: [
    { href: "/learn", label: "All contents", count: "lessons" },
    { href: "/learn#map", label: "The map", hint: "every lesson" },
    { href: "/glossary", label: "Glossary", count: "terms" },
    { href: "/feed.xml", label: "RSS feed", hint: "new lessons" },
  ],
  house: [
    { href: "/about", label: "About", hint: "who we are" },
    { href: "/about#how", label: "How we teach", hint: "house rules" },
    { href: "/about#corrections", label: "Corrections", hint: "in public" },
    { href: "/brand", label: "Brand kit", hint: "logo, colours" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/data-deletion", label: "Data deletion" },
  ],
  promise: "No cookies · no trackers",
} as const;

export const absolute = (path = "/") => new URL(path, SITE.url).toString();
