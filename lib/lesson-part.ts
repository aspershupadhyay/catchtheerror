import { readFileSync } from "node:fs";
import { join } from "node:path";

// One block out of a written lesson, so a page can show the real thing instead of a copy that goes stale. Runs at build
// time only, and stops the build if the lesson no longer has that block.

/** The attributes of the first <Tag …/> in a lesson: strings as they are, {values} read as JSON. */
export function lessonPart<T>(slug: string, tag: string): T {
  const mdx = readFileSync(join(process.cwd(), "content/lessons", `${slug}.mdx`), "utf8");
  const block = mdx.match(new RegExp(`<${tag}\\b([\\s\\S]*?)/>`))?.[1];
  if (!block) throw new Error(`content/lessons/${slug}.mdx has no <${tag} />`);
  return Object.fromEntries([...block.matchAll(/(\w+)=(?:"([^"]*)"|\{([^{}]*)\})/g)].map((m) => [m[1], m[2] ?? JSON.parse(m[3])])) as T;
}
