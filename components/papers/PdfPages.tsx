"use client";

import { useEffect, useRef } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

export type Pdf = { doc: PDFDocumentProxy; lib: typeof import("pdfjs-dist") };

/** asks arXiv for the PDF and opens it with pdf.js, which is only fetched when a paper needs it */
export async function openPdf(id: string): Promise<Pdf> {
  const lib = await import("pdfjs-dist/legacy/build/pdf.min.mjs");
  // the version is in the address, so a browser never pairs an old worker with a new library
  lib.GlobalWorkerOptions.workerSrc = `/pdfjs/${lib.version}/pdf.worker.min.mjs`;
  const doc = await lib.getDocument({ url: `https://arxiv.org/pdf/${id}` }).promise;
  return { doc, lib };
}

/** each page's number, for the ruler and the dock, which go by headings; heard and not seen */
function heading(n: number) {
  const h = document.createElement("h2");
  h.className = "sr-only";
  h.textContent = `Page ${n}`;
  return h;
}

/**
 * The pages of a PDF, one under another. Each is drawn when it comes near the screen, with its words laid over the picture so they can be
 * selected. `onLaid` hears that every page has its place, so the reader can go back to where they were; `onPage` hears about a page's words
 * once they're there, to put the marks back.
 */
export default function PdfPages({ pdf, onLaid, onPage }: { pdf: Pdf; onLaid: () => void; onPage: (words: HTMLElement, page: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tell = useRef({ onLaid, onPage });
  tell.current = { onLaid, onPage };

  useEffect(() => {
    const el = root.current!;
    const { doc, lib } = pdf;
    let gone = false;
    const drawn = new Set<number>();
    // the words over a page are sized from its width, which changes when a phone is turned or a window is dragged
    const wide = new Map<Element, number>();
    const sized = new ResizeObserver((seen) => {
      for (const { target } of seen) if (target.clientWidth) (target as HTMLElement).style.setProperty("--total-scale-factor", String(target.clientWidth / wide.get(target)!));
    });

    const draw = async (box: HTMLElement) => {
      const n = Number(box.dataset.page);
      if (drawn.has(n)) return;
      drawn.add(n);
      const page = await doc.getPage(n);
      if (gone) return;
      const asMade = page.getViewport({ scale: 1 }).width;
      const scale = box.clientWidth / asMade;
      const viewport = page.getViewport({ scale });
      box.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
      box.style.setProperty("--total-scale-factor", String(scale));
      const canvas = document.createElement("canvas");
      // sharp on a phone's screen, without asking it for more memory than it has
      const dots = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * dots);
      canvas.height = Math.floor(viewport.height * dots);
      canvas.setAttribute("aria-hidden", "true");
      const words = document.createElement("div");
      words.className = "textLayer";
      words.dataset.page = String(n);
      box.replaceChildren(heading(n), canvas, words);
      wide.set(box, asMade);
      sized.observe(box);
      await page.render({ canvas, viewport, transform: [dots, 0, 0, dots, 0, 0] }).promise;
      await new lib.TextLayer({ textContentSource: page.streamTextContent(), container: words, viewport }).render();
      if (!gone) tell.current.onPage(words, n);
    };

    const near = new IntersectionObserver(
      (seen) => {
        for (const e of seen) if (e.isIntersecting) void draw(e.target as HTMLElement).catch(() => drawn.delete(Number((e.target as HTMLElement).dataset.page)));
      },
      { rootMargin: "900px 0px" },
    );
    // every page is given the first one's shape before it's drawn, so a place part of the way down is the same place next time
    void doc.getPage(1).then((first) => {
      if (gone) return;
      const { width, height } = first.getViewport({ scale: 1 });
      const boxes = Array.from({ length: doc.numPages }, (_, i) => {
        const box = document.createElement("div");
        box.className = "pdf-page";
        box.id = `p-page-${i + 1}`;
        box.dataset.page = String(i + 1);
        box.style.aspectRatio = `${width} / ${height}`;
        box.append(heading(i + 1));
        return box;
      });
      el.replaceChildren(...boxes);
      tell.current.onLaid();
      for (const b of boxes) near.observe(b);
    });
    return () => {
      gone = true;
      near.disconnect();
      sized.disconnect();
    };
  }, [pdf]);

  return <div ref={root} className="pdf" />;
}
