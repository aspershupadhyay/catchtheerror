import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Wordmark } from "@/components/Logo";
import copy from "@/content/words.json";

export const metadata: Metadata = {
  title: "Our logo",
  description: "The Catch the Error name, why it’s spelled wrong, its colours, and files to download.",
  alternates: { canonical: "/brand" },
};

export default function Brand() {
  const t = copy.brand;
  return (
    <section className="wrap top logo-page">
      <Wordmark className="h-auto w-full max-w-[820px]" />
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>

      <h2>{t.files}</h2>
      <ul className="files">
        {t.list.map(([name, use, href]) => (
          <li key={href}>
            <a href={href} download>
              <b>{name}</b> <span>{use}</span>
            </a>
          </li>
        ))}
      </ul>

      <h2>{t.rules}</h2>
      <ul className="uses">
        {t.uses.map(([rule, why]) => (
          <li key={rule}>
            <b>{rule}</b> {why}
          </li>
        ))}
      </ul>

      <h2>{t.colours}</h2>
      <ul className="swatches">
        {t.named.map(([name, hex]) => (
          <li key={hex}>
            <i style={{ "--c": hex } as CSSProperties} />
            <b>{name}</b> <span>{hex}</span>
          </li>
        ))}
      </ul>

      <h2>{t.type}</h2>
      <p>{t.typeText}</p>
    </section>
  );
}
