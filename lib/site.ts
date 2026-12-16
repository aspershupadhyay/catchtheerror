// Everything the site says about who we are and where to find us lives here, so a new channel is a one-line change.
export const SITE = {
  name: "Catch the Error",
  short: "Catch the Error",
  url: "https://catchtheerror.com",
  locale: "en",
  tagline: "Tech, explained until it clicks.",
  description:
    "A free library for learning how technology works. Short courses on AI, the web and software, with interactive labs, a plain-language glossary and a source for every number.",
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
  { href: "/learn", label: "Courses", hint: "start at lesson one" },
  { href: "/labs", label: "Labs", hint: "tools to play with" },
  { href: "/glossary", label: "Glossary", hint: "the words, in plain language" },
  { href: "/about", label: "About", hint: "how we teach" },
] as const;

export const absolute = (path = "/") => new URL(path, SITE.url).toString();
