"use client";

import { checkShelves, type LibraryData } from "@/lib/content-schema";
import { can } from "./client";
import JsonForm, { type Json } from "./JsonForm";
import { PageHead, useStudio } from "./Shell";
import { Spinner } from "./ui";

// The shelves (content/library.json): the fields courses are grouped under on /learn, and the goals on the home page,
// each with its courses in the order to take them. The order of the courses themselves is set on each course's screen.

export default function LibrarySettings() {
  const { overview: ov, user } = useStudio();
  if (!ov) return <Spinner />;
  const { fields, goals, courses } = ov.library;
  return (
    <>
      <PageHead
        title="Fields and goals"
        lede="A field is a subject, like AI or Security: every course sits in one. A goal is a reason to be here, with the courses that get you there in order. Add one here and it shows on the home page and the courses page."
      />
      <div className="mt-12 max-w-[760px] border-t border-line pt-9">
        <JsonForm
          live={{ fields, goals } as unknown as Record<string, Json>}
          save={(changed, draft) => ({ path: "library", body: { ...changed, draft } })}
          canEdit={can(user, "editor")}
          locked="Editors and owners change these. You can read them here."
          choices={(path) => (/^goals\.\d+\.courses\.\d+$/.test(path) ? ov.courses.map((c) => ({ value: c.slug, label: c.title })) : undefined)}
          check={(now) => {
            const next = { ...(now as unknown as Pick<LibraryData, "fields" | "goals">), courses };
            const gone = ov.courses.filter((c) => !next.fields.some((f) => f.slug === c.field)).map((c) => `“${c.title}” is in the field “${c.field}”: keep it, or move the course first`);
            return [...checkShelves(next), ...gone];
          }}
        />
      </div>
    </>
  );
}
