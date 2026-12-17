// What the chapter reader is given besides the lesson itself. Built for each lesson page by lib/reader.ts from the
// library, so a new lesson needs no change to the reader.

export type ReaderLink = { href: string; title: string } | null;

export type ReaderData = {
  /** the lesson on the page */
  current: string;
  /** its part, for the bar's crumb */
  group: string;
  title: string;
  prev: ReaderLink;
  next: ReaderLink;
};
