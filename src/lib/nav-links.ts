export type NavLinkItem = {
  href: string;
  label: string;
};

/** The site's main sections, in the order the header, the phone menu and the
 *  footer all show them. */
export const navLinks: readonly NavLinkItem[] = [
  { href: "/", label: "Home" },
  { href: "/articles", label: "Articles" },
  { href: "/tutorials", label: "Tutorials" },
  { href: "/questions", label: "Questions" },
  { href: "/ask", label: "Ask" },
  { href: "/about", label: "About" },
];

/**
 * Whether `href` is the section `pathname` belongs to, as an `aria-current`
 * value: "page" on the section's own page, "true" anywhere inside it.
 */
export function currentSection(href: string, pathname: string): "page" | "true" | undefined {
  if (pathname === href) return "page";
  return href !== "/" && pathname.startsWith(`${href}/`) ? "true" : undefined;
}
