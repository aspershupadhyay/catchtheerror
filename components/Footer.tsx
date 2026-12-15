import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Mark, Wordmark } from "@/components/Logo";
import { LESSONS } from "@/lib/lessons";
import { CHANNELS, SITE } from "@/lib/site";
import { latest } from "@/lib/videos";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer surface-ink" data-surface="dark">
      <div className="container">
        <div className="footer-cta">
          <p className="footer-kicker mono">catch (e) {"{"}</p>
          <p className="footer-line">
            One claim at a time. <em>With receipts.</em>
          </p>
          <div className="footer-actions">
            <a className="btn btn-accent" href={SITE.youtube.subscribe} target="_blank" rel="noopener noreferrer">
              <Icon name="youtube" /> Subscribe on YouTube
            </a>
            <a className="btn btn-ghost" href={SITE.instagram.href} target="_blank" rel="noopener noreferrer">
              <Icon name="instagram" /> Follow on Instagram
            </a>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h2 className="footer-h mono">Latest catches</h2>
            <ul>
              {latest(4).map((v) => (
                <li key={v.id}>
                  <Link href={`/watch/${v.slug}`}>{v.claim}</Link>
                </li>
              ))}
              <li>
                <Link href="/watch" className="footer-more">
                  All videos <Icon name="arrow" size={16} />
                </Link>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-h mono">Learn</h2>
            <ul>
              {LESSONS.map((l) => (
                <li key={l.slug}>
                  <Link href={`/learn/${l.slug}`}>{l.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-h mono">The house</h2>
            <ul>
              <li><Link href="/about">About &amp; house rules</Link></li>
              <li><Link href="/about#corrections">Corrections</Link></li>
              <li><Link href="/brand">Brand kit</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li>
                <a href="/feed.xml" className="footer-rss">
                  <Icon name="rss" size={16} /> RSS feed
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h2 className="footer-h mono">Follow</h2>
            <ul>
              {CHANNELS.map((c) => (
                <li key={c.name}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer">
                    {c.name} <span className="mono muted">{c.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-mark" aria-hidden="true">
          <Mark />
          <Wordmark />
        </div>

        <div className="footer-base mono">
          <p>
            © {year} {SITE.name}
          </p>
          <p>No cookies. No trackers. Static and fast.</p>
          <p>
            {"}"} // build {process.env.BUILD_COMMIT} · {process.env.BUILD_DATE}
          </p>
        </div>
      </div>
    </footer>
  );
}
