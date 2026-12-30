import { FaGlobe } from "react-icons/fa";
import { site } from "@/lib/site";
import Arrow from "./Arrow";
import Link from "./Link";

/** The way over to my portfolio, on the same lit band as the top of the home page. */
export default function PortfolioCta() {
  return (
    <section className="cta mt-12">
      <div className="flex items-start gap-4">
        <span className="icon-tile max-sm:hidden!">
          <FaGlobe className="h-[1.15rem] w-[1.15rem]" aria-hidden />
        </span>
        <div>
          <h2 className="text-2xl font-bold leading-tight text-fg">
            See the work behind the writing
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Curious about the projects behind these posts? My portfolio is a
            closer look at what I build — my embedded, firmware &amp; PCB projects,
            experience, and skills, all in one place.
          </p>
        </div>
      </div>
      <Link
        href={site.portfolioUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary shrink-0 gap-2"
      >
        View my portfolio
        <Arrow className="btn-arrow" />
      </Link>
    </section>
  );
}
