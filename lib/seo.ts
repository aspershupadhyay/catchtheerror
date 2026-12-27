import type { Metadata } from "next";
import { lessonBySlug, type Lesson } from "@/lib/courses";
import { explainedHref, originalHref, pdfHref, pictureHref, textHref, type Explained } from "@/lib/explained";
import { isoDay } from "@/lib/format";
import { TERMS } from "@/lib/glossary";
import { OPEN, planOf, type Plan } from "@/lib/plan";
import { absolute, CHANNELS, SITE } from "@/lib/site";

/** what every shared link says about the site. Next puts a page's openGraph in place of its parent's and never adds the two together, so each
 *  page has to say all of it */
export const SHARED = { siteName: SITE.name, locale: "en_GB" } as const;

/** the home page's sharing picture, for a page without one of its own */
const HOME_PICTURE = { url: "/opengraph-image.png", alt: `${SITE.name}: ${SITE.tagline}` };

/** What a page says about itself to search engines and to whoever it's shared with: its name, what's on it, and its own address. Without the
 *  address in both places, every share of it counts for the home page. */
export const pageHead = (path: string, title: string, description: string, picture = HOME_PICTURE) =>
  ({
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...SHARED, type: "website", title, description, url: path, images: [{ ...picture, type: "image/png", width: 1200, height: 630 }] },
  }) satisfies Metadata;

// schema.org JSON-LD builders. Rendered by <JsonLd>, which escapes "<" so data can never close the script tag. They say
// only what's on the page: nothing about a course or a lesson that isn't written yet.

const org = { "@id": absolute("/#org") };
/** who wrote it, in full: a search engine reads one page at a time, and the home page is the only one that says who #org is */
const us = { "@type": "Organization", ...org, name: SITE.name, url: SITE.url, logo: { "@type": "ImageObject", url: absolute("/brand/icon-512.png"), width: 512, height: 512 } };
const FREE = { isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" } };

export const organization = () => ({
  "@type": ["Organization", "EducationalOrganization"],
  ...org,
  name: SITE.name,
  alternateName: SITE.short,
  url: SITE.url,
  logo: { "@type": "ImageObject", url: absolute("/brand/icon-512.png"), width: 512, height: 512 },
  sameAs: CHANNELS.map((c) => c.href),
  description: SITE.description,
  publishingPrinciples: absolute("/about#how"),
  correctionsPolicy: absolute("/about#corrections"),
});

export const website = () => ({
  "@type": "WebSite",
  "@id": absolute("/#website"),
  name: SITE.name,
  // how people type it, for the name that's shown above a search result
  alternateName: [SITE.name.replace(/\s/g, "").toLowerCase(), new URL(SITE.url).host],
  description: SITE.description,
  url: SITE.url,
  inLanguage: SITE.locale,
  publisher: org,
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
});

const course = (p: Plan) => ({
  "@type": "Course",
  "@id": absolute(`${p.href}#course`),
  name: p.title,
  description: p.description,
  url: absolute(p.href),
  inLanguage: SITE.locale,
  provider: { "@type": "Organization", name: SITE.name, sameAs: SITE.url },
  ...FREE,
});

/** the courses with something to read, as one list */
export const courseList = () => ({
  "@type": "ItemList",
  "@id": absolute("/learn#courses"),
  itemListElement: OPEN.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: course(p) })),
});

/** a course's own page */
export const courseData = (p: Plan) =>
  p.open
    ? {
        ...course(p),
        about: p.field.title,
        teaches: p.outcomes,
        coursePrerequisites: [p.start, ...p.needs.map((c) => ({ "@type": "Course", name: c.title, url: absolute(c.href) }))],
        hasPart: p.parts.flatMap((l) => l.lessons.flatMap((x) => (x.href ? [{ "@type": "LearningResource", "@id": absolute(`${x.href}#lesson`), name: x.title, description: x.question, url: absolute(x.href) }] : []))),
      }
    : { "@type": "WebPage", "@id": absolute(`${p.href}#page`), name: p.title, description: p.description, url: absolute(p.href), publisher: org };

export const lessonData = (l: Lesson) => ({
  "@type": ["Article", "LearningResource"],
  "@id": absolute(`${l.href}#lesson`),
  headline: l.seo ?? l.title,
  alternativeHeadline: l.title,
  description: l.description,
  abstract: l.answer,
  url: absolute(l.href),
  mainEntityOfPage: absolute(l.href),
  datePublished: isoDay(l.published),
  dateModified: isoDay(l.updated ?? l.published),
  inLanguage: SITE.locale,
  author: us,
  publisher: us,
  learningResourceType: "Lesson",
  educationalLevel: l.level === "Starter" ? "Beginner" : l.level,
  timeRequired: `PT${l.minutes}M`,
  teaches: l.learn,
  about: { "@type": "Thing", name: planOf(l.course.slug).field.title },
  ...FREE,
  isPartOf: { "@type": "Course", "@id": absolute(`${l.course.href}#course`), name: l.course.title, url: absolute(l.course.href) },
  position: l.index + 1,
  // the words it explains, which is what people and assistants look things up by
  keywords: l.words.map((id) => TERMS.find((t) => t.id === id)?.term ?? id),
  encoding: { "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: absolute(`${l.href}.md`) },
});

/** one paper, explained by us: our article about somebody else's */
export const explainedData = (p: Explained) => ({
  "@type": "Article",
  "@id": absolute(`${explainedHref(p)}#article`),
  headline: p.seo,
  alternativeHeadline: p.title,
  description: p.description,
  abstract: p.line,
  url: absolute(explainedHref(p)),
  mainEntityOfPage: absolute(explainedHref(p)),
  image: absolute(pictureHref(p)),
  datePublished: isoDay(p.date),
  dateModified: isoDay(p.updated ?? p.date),
  inLanguage: SITE.locale,
  author: us,
  publisher: us,
  isAccessibleForFree: true,
  isPartOf: { "@id": absolute("/papers/daily#papers") },
  keywords: [p.title, ...p.words.map(([term]) => term)],
  // what it's about is the paper, which is its authors' and not ours
  about: { "@id": absolute(`${explainedHref(p)}#paper`) },
  citation: {
    "@type": "ScholarlyArticle",
    "@id": absolute(`${explainedHref(p)}#paper`),
    name: p.paper.title,
    url: originalHref(p),
    sameAs: `https://doi.org/10.48550/arXiv.${p.paper.id}`,
    identifier: `arXiv:${p.paper.id}`,
    datePublished: isoDay(p.paper.dated),
    author: p.paper.authors.map((name) => ({ "@type": "Person", name })),
  },
  mentions: p.lessons.map((slug) => lessonBySlug(slug)!).map((l) => ({ "@type": "LearningResource", "@id": absolute(`${l.href}#lesson`), name: l.title, url: absolute(l.href) })),
  encoding: [
    { "@type": "MediaObject", encodingFormat: "application/pdf", contentUrl: absolute(pdfHref(p)) },
    { "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: absolute(textHref(p)) },
  ],
});

/** every explained paper, newest first, as the page that lists them has them */
export const explainedList = (all: readonly Explained[], name: string, description: string) => ({
  "@type": "CollectionPage",
  "@id": absolute("/papers/daily#papers"),
  name,
  description,
  url: absolute("/papers/daily"),
  inLanguage: SITE.locale,
  publisher: org,
  mainEntity: { "@type": "ItemList", numberOfItems: all.length, itemListElement: all.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: absolute(explainedHref(p)) })) },
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
