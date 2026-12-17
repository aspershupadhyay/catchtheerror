// What the chapter reader is given: everything it shows comes from here and from the lesson itself, so a new lesson
// needs no change to the reader. Built for each lesson page by lib/reader.ts.

/** One lesson in the reader's contents, with its drawing for the preview card. */
export type ReaderEntry = {
  slug: string;
  href: string;
  title: string;
  /** "Lesson_001": its place in the course, for the preview card */
  number: string;
  /** the lesson's drawing in light and dark, or null if it has none */
  figure: { light: string; dark: string } | null;
};

/** A part of the course, with its written lessons. */
export type ReaderGroup = { title: string; entries: ReaderEntry[] };

export type ReaderLink = { href: string; title: string } | null;

export type ReaderData = {
  /** the name at the top of the contents, and where it leads */
  name: string;
  nameHref: string;
  groups: ReaderGroup[];
  /** the lesson on the page */
  current: string;
  /** its part, for the bar's crumb */
  group: string;
  title: string;
  prev: ReaderLink;
  next: ReaderLink;
};
