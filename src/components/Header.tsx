import { site } from "@/lib/site";
import { navLinks } from "@/lib/nav-links";
import BrandLink from "./BrandLink";
import ThemeToggle from "./ThemeToggle";
import HeaderAuth from "./HeaderAuth";
import DesktopNav from "./DesktopNav";
import MobileNav from "./MobileNav";
import NavProgress from "./NavProgress";

// Deliberately a sync, cookie-free server component: it renders in the root
// layout, so any cookies()/auth lookup here would force EVERY page in the
// site dynamic. All auth-dependent UI lives in the HeaderAuth/AdminNavLink
// client islands instead.

export default function Header() {
  return (
    <header className="site-header sticky top-0 z-40">
      <div className="gutter mx-auto flex h-14 w-full items-center gap-2 md:gap-3 lg:gap-5">
        <BrandLink
          href="/"
          className="brand text-fg transition-transform active:scale-95"
        >
          <span aria-hidden className="brand-tile">
            $<span>_</span>
          </span>
          <span className="font-display text-xl font-bold">{site.name}</span>
        </BrandLink>

        <DesktopNav links={navLinks} />

        <div className="ms-auto flex items-center gap-1.5 md:ms-0 md:gap-2">
          <MobileNav links={navLinks} />
          <HeaderAuth />
          <ThemeToggle />
        </div>
      </div>
      <NavProgress />
    </header>
  );
}
