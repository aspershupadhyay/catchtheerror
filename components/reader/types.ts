// What the chapter reader is given besides the lesson itself. Built for each lesson page by lib/reader.ts from the
// library, so a new lesson needs no change to the reader.

export type ReaderLink = { href: string; title: string } | null;

export type ReaderData = {
  /** the lesson on the page */
  current: string;
  /** its course, for the path at the top of the lesson */
  course: { title: string; href: string };
  /** its part */
  group: string;
  title: string;
  prev: ReaderLink;
  next: ReaderLink;
};

/** The five reading sizes the Aa panel steps through; the default is the second. The sizes live in styles/reader.css. */
export const SIZES = ["Small", "Default", "Large", "Larger", "Largest"] as const;
export const DEFAULT_SIZE = 1;
export type Face = "serif" | "sans";
