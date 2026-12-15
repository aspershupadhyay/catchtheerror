import { absolute, CHANNELS, SITE } from "@/lib/site";

// schema.org JSON-LD builders. Rendered by <JsonLd>, which escapes "<" so data can never close the script tag.

export const organization = () => ({
  "@type": "Organization",
  "@id": absolute("/#org"),
  name: SITE.name,
  alternateName: SITE.short,
  url: SITE.url,
  logo: { "@type": "ImageObject", url: absolute("/brand/icon-512.png"), width: 512, height: 512 },
  sameAs: CHANNELS.map((c) => c.href),
  description: SITE.description,
});

export const website = () => ({
  "@type": "WebSite",
  "@id": absolute("/#website"),
  name: SITE.name,
  url: SITE.url,
  inLanguage: SITE.locale,
  publisher: { "@id": absolute("/#org") },
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
