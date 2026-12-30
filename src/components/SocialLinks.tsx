import { createElement } from "react";
import { getSocialIcon } from "@/lib/social-icons";
import type { SocialLink } from "@/lib/site";

/** `platform` picks the icon where the label is a name of the member's own choosing. */
type Pill = SocialLink & { platform?: string };

const Face = ({ link: { label, platform } }: { link: Pill }) => (
  <>
    {createElement(getSocialIcon(platform ?? label), { className: "h-4 w-4 shrink-0", "aria-hidden": true })}
    <span className="min-w-0 truncate">
      <bdi>{label}</bdi>
    </span>
  </>
);

/**
 * Where else to find someone: pills of one size on an even grid, so the icons and the
 * names line up down every column. Two to a row where there is little room; one too many
 * for that, and the first takes a row to itself. A name with more than one address opens
 * a short list of them.
 */
export default function SocialLinks({ links }: { links: readonly Pill[] }) {
  return (
    <div className="link-pills">
      <ul data-odd={links.length % 2 === 1 || undefined} style={{ "--count": links.length } as React.CSSProperties}>
        {links.map((link) => (
          <li key={link.href ?? link.label}>
            {link.links ? (
              <details className="link-more">
                <summary className="btn-ghost">
                  <Face link={link} />
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                    className="link-more-arrow"
                  >
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </summary>
                <ul>
                  {link.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Face link={link} />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
