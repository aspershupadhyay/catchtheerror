/**
 * A heading's address on its page: "What’s inside" is #whats-inside. The headings and the outline above them both use it.
 * Raised digits count as plain ones, because the page has already turned x² into x<sup>2</sup> by the time a heading asks.
 */
export const slugOf = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
