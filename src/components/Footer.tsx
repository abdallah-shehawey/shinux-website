import { FaRss } from "react-icons/fa";
import { navLinks } from "@/lib/nav-links";
import { site } from "@/lib/site";
import { getSocialIcon } from "@/lib/social-icons";
import Link from "./Link";

/** The ones worth repeating on every page; the full list is on /about. */
const elsewhere = ["GitHub", "LinkedIn", "Portfolio"].flatMap((label) => {
  const href = site.socials.find((s) => s.label === label)?.href;
  return href ? [{ label, href }] : [];
});

export default function Footer() {
  const year = new Date().getFullYear();
  const linkClass = "inline-flex items-center gap-2 py-1 transition-colors hover:text-accent";

  return (
    <footer className="site-footer">
      <div className="mx-auto w-full gutter pt-10 pb-8 text-sm text-muted">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-sm">
            {/* The face is a static SVG of baked vector outlines rather than
                <pre> text, so a browser-forced font can no longer break its
                alignment. The wording beside it is ordinary text — it just
                reflows, it has nothing to line up with. */}
            <div
              translate="no"
              className="notranslate mb-4 flex select-none items-center gap-3 text-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ascii-face.svg"
                alt=""
                width={40}
                height={39}
                className="h-[50px] w-auto opacity-70"
              />
              <div className="font-mono text-xs leading-relaxed text-accent">
                <div className="font-display text-xl font-bold leading-tight text-fg">{site.name}</div>
                <div><span className="text-muted">$</span> {`echo "share & learn"`}</div>
              </div>
            </div>
            <p className="leading-relaxed">{site.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16 lg:gap-24">
            <nav aria-labelledby="footer-explore">
              <p id="footer-explore" className="mb-2 font-semibold text-fg">
                Explore
              </p>
              <ul>
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} scroll={false} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p id="footer-elsewhere" className="mb-2 font-semibold text-fg">
                Elsewhere
              </p>
              <ul aria-labelledby="footer-elsewhere">
                {elsewhere.map((s) => {
                  const Icon = getSocialIcon(s.label);
                  return (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {s.label}
                      </a>
                    </li>
                  );
                })}
                <li>
                  {/* A new tab, like the rest of this list — and because a feed is
                      not a page the router can navigate to. */}
                  <a href="/rss.xml" target="_blank" rel="noopener" className={linkClass}>
                    <FaRss className="h-3.5 w-3.5" aria-hidden />
                    RSS feed
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-xs">
          {`© ${year} ${site.name} — All rights reserved.`}
        </p>
      </div>
    </footer>
  );
}
