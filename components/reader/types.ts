// What the chapter reader is told about the lesson it holds.

export type ReaderData = {
  /** the lesson on the page */
  current: string;
  title: string;
};

/** The reading sizes in styles/reader.css. The bar's Ab switches between the default and the large one. */
export const DEFAULT_SIZE = 1;
export const LARGE_SIZE = 2;
