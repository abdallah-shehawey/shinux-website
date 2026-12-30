import type { ReactNode } from "react";
import { FaGlobe } from "react-icons/fa";
import { site } from "@/lib/site";
import Arrow from "./Arrow";
import Link from "./Link";

// A few career highlights, mirrored from my portfolio (abdallahshehawey.vercel.app),
// so the home page says who's behind the writing at a glance.
const authorHighlights = [
  { value: "20+", label: "Embedded projects" },
  { value: "650+", label: "Training hours" },
  { value: "5★", label: "HackerRank C" },
];

/** The top of the home page, for the page and for its loading screen. */
export default function HomeHero({
  name,
  photo,
  terminal,
}: {
  name: string;
  /** What fills the circle beside the name. */
  photo: ReactNode;
  terminal: ReactNode;
}) {
  return (
    <section className="hero">
      <div className="gutter grid grid-cols-1 items-stretch gap-10 py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-20">
        <div className="hero-copy flex h-full flex-col justify-center space-y-6">
          {/* The line in the middle is the OS: the second half is below it. */}
          <h1 className="hero-title">
            Notes from{" "}
            <span className="hero-below">
              <span className="shine">below the OS</span>
            </span>
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">
            Embedded Linux, RTOS internals, and everything else on the way
            from firmware to the kernel — write-ups, hands-on tutorials,
            and a Q&amp;A archive.
          </p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            From bare-metal register programming on ARM Cortex-M to building
            custom Linux images with Yocto and Buildroot — every article
            here comes from real projects, real datasheets, and real
            debugging sessions. Topics span device drivers, AUTOSAR BSW,
            real-time scheduling, CAN/LIN networking, Linux administration,
            and DevOps essentials like Ansible, Docker, CI/CD pipelines, and
            Git workflows.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/articles" className="btn-primary gap-2">
              Browse articles
              <Arrow className="btn-arrow" />
            </Link>
            <Link href="/tutorials" className="btn-ghost">
              Explore tutorials
            </Link>
            <Link href="/ask" className="btn-ghost">
              Ask a question
            </Link>
          </div>
        </div>

        {terminal}
      </div>

      {/* Who's behind the writing — condensed from my portfolio */}
      <div className="hero-foot">
        <div className="gutter grid gap-x-10 gap-y-5 py-7 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-mono text-2xl font-bold text-accent-fg shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--on-ring)]">
              {photo}
            </span>
            <div>
              <p className="mb-1 font-mono text-xs text-accent">
                <span className="text-muted">$</span> <span className="text-accent">whoami</span>
              </p>
              <h2 className="text-2xl font-bold">{name}</h2>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Embedded Software Engineer &amp; PCB Designer at NiroTronix,
            and an Electronics &amp; Communication Engineering graduate of
            Al-Azhar University (May 2026 — Cumulative Grade: Very Good). I
            design boards in KiCad, write firmware in C/C++ for STM32, AVR
            and PIC, build device drivers from the datasheet up, and care about
            deterministic, real-time code — automotive-grade, RTOS-based
            systems (CAN, LIN, UART, SPI, I2C) and the AUTOSAR stack. Lately
            I&apos;m going deeper into Embedded Linux — kernel fundamentals,
            Yocto, and Buildroot — and this blog is where I write that part
            down.
          </p>
          <div className="lg:border-s lg:border-border lg:ps-10">
            <ul className="grid grid-cols-3 gap-4 sm:flex sm:gap-8 lg:justify-between lg:gap-6">
              {authorHighlights.map((h) => (
                <li key={h.label}>
                  <div className="font-display text-2xl font-bold tabular-nums text-fg">
                    {h.value}
                  </div>
                  <div className="text-xs text-muted">{h.label}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 lg:flex-nowrap">
              <a
                href={site.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary gap-2 whitespace-nowrap"
              >
                <FaGlobe className="h-4 w-4" aria-hidden />
                View my portfolio
              </a>
              <Link href="/about" className="btn-ghost whitespace-nowrap">
                More about me
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
