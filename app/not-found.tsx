import type { Metadata } from "next";
import Sketch from "@/components/Sketch";
import SiteChrome from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import Suggest from "@/components/Suggest";
import copy from "@/content/words.json";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// The 404. The "did you mean" is worked out in the browser, because a static page doesn't know which address it's answering.
export default function NotFound() {
  const t = copy.lost;
  return (
    <SiteChrome>
      <section className="wrap top course-top lost">
        <div>
          <h1>{t.title}</h1>
          <p className="lead">{t.text}</p>
          <p className="lead">
            <Suggest routes={ROUTES} />
          </p>
          <p className="go-row">
            <Link className="go" href="/">
              {t.home}
            </Link>
          </p>
        </div>
        <Sketch name="flow" className="now" />
      </section>
    </SiteChrome>
  );
}
