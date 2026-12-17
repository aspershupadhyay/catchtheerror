// What the chapter reader is given besides the lesson itself. Built for each lesson page by lib/reader.ts from the
// library, so a new lesson needs no change to the reader.

export type ReaderLink = { href: string; title: string } | null;

export type ReaderData = {
  /** the lesson on the page */
  current: string;
  /** its course and part, for the path at the top of the lesson */
  course: { title: string; href: string };
  /** its part */
  group: string;
  title: string;
  prev: ReaderLink;
  next: ReaderLink;
};

/** The reading sizes in styles/reader.css. The bar's Ab switches between the default and the large one. */
export const DEFAULT_SIZE = 1;
export const LARGE_SIZE = 2;
