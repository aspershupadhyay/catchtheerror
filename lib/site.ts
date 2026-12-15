// Everything the site says about who we are and where to find us lives here, so a new channel is a one-line change.
export const SITE = {
  name: "Catch the Error",
  short: "catch(e)",
  url: "https://catchtheerror.com",
  locale: "en",
  tagline: "Every big claim has a catch.",
  description:
    "A tech media house for AI and software. Short videos and lessons that take the hype at its best, find the catch, and show you the receipts.",
  youtube: {
    channelId: "UCPDS5Vb9o3zkFff8Ko-f-ng",
    handle: "@catchtheerrorr",
    href: "https://www.youtube.com/@catchtheerrorr",
    subscribe: "https://www.youtube.com/@catchtheerrorr?sub_confirmation=1",
  },
  instagram: { handle: "@catchtheerror", href: "https://www.instagram.com/catchtheerror/" },
} as const;

export const CHANNELS = [
  { name: "YouTube", handle: SITE.youtube.handle, href: SITE.youtube.href },
  { name: "Instagram", handle: SITE.instagram.handle, href: SITE.instagram.href },
] as const;

export const NAV = [
  { href: "/watch", label: "Watch", hint: "every catch, with receipts" },
  { href: "/learn", label: "Learn", hint: "lessons that start at the mistake" },
  { href: "/about", label: "About", hint: "the house and its rules" },
] as const;

export const absolute = (path = "/") => new URL(path, SITE.url).toString();
