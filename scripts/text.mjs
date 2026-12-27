// After the build: everything we've written, as plain Markdown, for AI assistants and anyone else who'd rather not have
// the pictures. out/learn/<course>/<lesson>.md sits beside each lesson's page, out/learn/<course>.md beside each course's,
// and out/llms-full.txt is all of it in one file. An explained paper gets the same: out/papers/daily/<slug>.md. The words come from content/snapshot.json, the same files the pages
// are built from; how each block reads is in lib/markdown.ts.
//
// Usage: node scripts/text.mjs [dir=out]
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

// the site's own imports, the way TypeScript reads them: "@/lib/x" and "./x" are .ts files
const root = join(import.meta.dirname, "..");
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? pathToFileURL(join(root, name.endsWith(".json") ? name.slice(2) : `${name.slice(2)}.ts`)).href : /^\.\.?\/[\w/-]+$/.test(name) ? `${name}.ts` : name, context),
});
const { plainLesson } = await import("../lib/markdown.ts");
const { TERMS } = await import("../lib/glossary.ts");
const { before } = await import("../lib/content-schema.ts");
const { markdown } = await import("./explained.mjs");

const dir = process.argv[2] ?? "out";
const { library, courses, site, lessons, bodies, drawings } = JSON.parse(readFileSync(join(root, "content/snapshot.json"), "utf8"));
const absolute = (path) => new URL(path, site.site.url).toString();
const save = (path, text) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), `${text.trim()}\n`);
};
const list = (items) => items.map((x) => `- ${x}`).join("\n");

/** the lesson before and the lesson after, so a reader who came in the middle can go either way */
const beside = (slug, course) => {
  const all = course.modules.flatMap((m) => m.lessons.filter((x) => typeof x === "string"));
  const at = all.indexOf(slug);
  const row = (name, x) => (x ? `\n- ${name}: [${lessons[x].title}](${absolute(`/learn/${course.slug}/${x}.md`)})` : "");
  return row("The lesson before", all[at - 1]) + row("The lesson after", all[at + 1]);
};
const takeFirst = (c) => before(c.slug, courses).filter((x) => !courses[x].archived).map((x) => `[${courses[x].title}](${absolute(`/learn/${x}`)})`).join(", then ");

const lessonText = (slug, course) => {
  const m = lessons[slug];
  const words = m.words.map((id) => TERMS.find((t) => t.id === id)).filter(Boolean);
  return `# ${m.title}

> ${m.line} ${m.question} ${m.answer}

- Page: ${absolute(`/learn/${course.slug}/${slug}`)}
- Course: ${course.title} (${absolute(`/learn/${course.slug}`)})
- Published ${m.published}${m.updated ? `, updated ${m.updated}` : ""} by ${site.site.name}. Free to read, about ${m.minutes} minutes.${beside(slug, course)}

After this lesson you can:

${list(m.learn)}

The picture: ${drawings[slug]?.hero.alt ?? m.picture}

${plainLesson(bodies[slug], absolute, drawings[slug])}

## Words

${list(words.map((t) => `**${t.term}:** ${t.def}`))}`;
};

const full = [];
let n = 0;
for (const c of library.courses.map((slug) => courses[slug])) {
  const written = c.modules.flatMap((m) => m.lessons.filter((x) => typeof x === "string"));
  if (!written.length) continue;
  const parts = c.modules
    .map((m) => {
      const rows = m.lessons.map((x) => (typeof x === "string" ? `- [${lessons[x].title}](${absolute(`/learn/${c.slug}/${x}`)}): ${lessons[x].question}` : `- ${x.planned}: ${x.question} (planned)`));
      // lessons of other courses that belong here too, at their own addresses
      for (const x of m.also ?? []) {
        const home = Object.values(courses).find((o) => o.modules.some((y) => y.lessons.includes(x)));
        rows.push(`- [${lessons[x].title}](${absolute(`/learn/${home.slug}/${x}`)}): ${lessons[x].question} (in ${home.title})`);
      }
      return `### ${m.title}\n\n${m.blurb}\n\n${rows.join("\n")}`;
    })
    .join("\n\n");
  const text = `# ${c.title}\n\n> ${c.description}\n\nBy the end, you can:\n\n${list(c.outcomes)}\n\nWhat you need first: ${c.start}${c.needs ? ` Take these courses first: ${takeFirst(c)}.` : ""}\n\n## Lessons\n\n${parts}`;
  save(`learn/${c.slug}.md`, text);
  // an archived course keeps its pages, and nothing lists it
  if (!c.archived) full.push(text);
  for (const slug of written) {
    const lesson = lessonText(slug, c);
    save(`learn/${c.slug}/${slug}.md`, lesson);
    if (!c.archived) full.push(lesson);
    n++;
  }
}
const daily = join(root, "content/papers/daily");
const papers = readdirSync(daily).sort().reverse().map((folder) => JSON.parse(readFileSync(join(daily, folder, "paper.json"), "utf8")));
for (const p of papers) {
  const text = markdown(p, absolute(`/papers/${p.slug}.pdf`));
  save(`papers/daily/${p.slug}.md`, text);
  full.push(text);
}
save("llms-full.txt", `# ${site.site.name}\n\n> ${site.site.description}\n\n${full.join("\n\n---\n\n")}`);
console.log(`text: ${n} lessons and ${papers.length} papers as Markdown`);
