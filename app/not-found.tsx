import type { Metadata } from "next";
import { Scene } from "@/components/dig/Pictures";
import SiteChrome from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import Suggest from "@/components/Suggest";
import copy from "@/content/dig.json";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// The 404: whatever address you typed, as our AI would draw it. The animal and the "did you mean" are worked out in the
// browser, because a static page doesn't know which address it's answering.
export default function NotFound() {
  const t = copy.lost;
  return (
    <SiteChrome>
      <section className="sky lost">
        <Scene name="lost" />
        <div>
          <h1>{t.title}</h1>
          <p>{t.text}</p>
          <p>
            <Suggest routes={ROUTES} />
          </p>
          <Link className="go" href="/">
            {t.home}
          </Link>
        </div>
      </section>
    </SiteChrome>
  );
}
