"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { NotesButton, NotesPanel, useNotes } from "@/components/reader/Notes";
import Frame from "@/components/reader/Reader";
import type { ReaderData } from "@/components/reader/types";

/** our explanation of a paper on the lesson's page, with a notebook of its own. The words are rendered by the page, on the server */
type Props = { id: string; title: string; from: string; data: ReaderData; head: ReactNode; sidebar: ReactNode; children: ReactNode };

export default function DailyReader({ id, title, from, data, head, sidebar, children }: Props) {
  const notes = useNotes(id, title, from);
  const { paint } = notes;
  const press = useRef(notes.press);
  press.current = notes.press;

  useEffect(() => {
    paint();
    const words = document.getElementById("rd-article");
    const on = (e: Event) => press.current(e);
    words?.addEventListener("click", on);
    return () => words?.removeEventListener("click", on);
  }, [paint]);

  return (
    <Frame data={data} covered={notes.open} head={head} sidebar={sidebar} extra={<NotesButton notes={notes} />} side={<NotesPanel notes={notes} />}>
      {children}
    </Frame>
  );
}
