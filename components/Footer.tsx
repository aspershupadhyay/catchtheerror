import { EMAIL } from "@/components/Legal";
import { Wordmark } from "@/components/Logo";
import Link from "@/components/SmartLink";
import { SearchButton, ThemeChoices } from "@/components/ThemeSwitch";
import { CHANNELS, FOOTER, SITE } from "@/lib/site";

// The bottom of every page: who we are, everywhere else to go, and the name with its mistake in it. Its words and links
// are in content/site.json. On phones it also has search and light or dark, which wide screens have at the top.

export default function Footer() {
  return (
    <footer className="foot">
      <p>{FOOTER.note}</p>
      <nav aria-label="More">
        <ul>
          {FOOTER.links.map((l) => (
            <li key={l.href}>{l.href.endsWith(".xml") ? <a href={l.href}>{l.label}</a> : <Link href={l.href}>{l.label}</Link>}</li>
          ))}
          {CHANNELS.map((c) => (
            <li key={c.name}>
              <a href={c.follow} target="_blank" rel="noopener noreferrer">
                {c.name}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </li>
        </ul>
      </nav>
      <div className="phone">
        <SearchButton />
        <ThemeChoices />
      </div>
      <p className="fine">{FOOTER.fine}</p>
      <p className="fine">
        © {new Date().getFullYear()} {SITE.name}
      </p>
      <Wordmark />
    </footer>
  );
}
