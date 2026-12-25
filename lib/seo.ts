import type { Lesson } from "@/lib/courses";
import { isoDay } from "@/lib/format";
import { TERMS } from "@/lib/glossary";
import { OPEN, planOf, type Plan } from "@/lib/plan";
import { absolute, CHANNELS, SITE } from "@/lib/site";

// schema.org JSON-LD builders. Rendered by <JsonLd>, which escapes "<" so data can never close the script tag. They say
// only what's on the page: nothing about a course or a lesson that isn't written yet.

const org = { "@id": absolute("/#org") };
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
  author: org,
  publisher: org,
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

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
