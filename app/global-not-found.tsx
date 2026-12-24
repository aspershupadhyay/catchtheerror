import type { Metadata } from "next";
import RootLayout from "@/app/layout";
import Sketch from "@/components/Sketch";
import SiteChrome from "@/components/SiteChrome";
import Link from "@/components/SmartLink";
import Suggest from "@/components/Suggest";
import copy from "@/content/words.json";
import { ROUTES } from "@/lib/routes";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { metadataBase: new URL(SITE.url), title: "Page not found", robots: { index: false } };

// The 404. It's a global one, with the whole document in it, because an ordinary not-found.tsx is sent along with every page of the site: its
// menu, search and all, a second time. The "did you mean" is worked out in the browser, because a static page doesn't know which address it's answering.
export default function NotFound() {
  const t = copy.lost;
  return (
    <RootLayout>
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
    </RootLayout>
  );
}
