/** A heading's address on its page: "What’s inside" is #whats-inside. The headings and the outline above them both use it. */
export const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
