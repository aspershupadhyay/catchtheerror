// What the chapter reader is told about the lesson it holds.

export type ReaderData = {
  /** the lesson on the page */
  current: string;
  title: string;
  /** the part of the course it's in */
  part: { title: string; href: string };
  /** the lessons before and after it */
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
  /** a paper is read in the same frame as a lesson (components/papers): the bars say so, and it isn't counted as a lesson done */
  paper?: boolean;
};

/** The reading sizes in styles/reader.css. The bar's Ab switches between the default and the large one. */
export const DEFAULT_SIZE = 1;
export const LARGE_SIZE = 2;
