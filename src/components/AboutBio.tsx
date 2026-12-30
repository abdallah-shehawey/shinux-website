import type { ReactNode } from "react";

const ICONS = {
  now: "M13 2 4.5 13.5H11L10 22l9-12h-6.5L13 2Z",
  focus: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3V1M12 23v-2M3 12H1M23 12h-2",
  teaching: "M12 4 1.5 9.5 12 15l10.5-5.5L12 4ZM6 12.2v4.6c3.4 2.6 8.6 2.6 12 0v-4.6M22.5 9.5v6",
  time: "m8 8-4.5 4L8 16M16 8l4.5 4-4.5 4M13.6 5l-3.2 14",
};

/** One side of the story: what it is about, then the text. */
function Topic({
  name,
  icon,
  children,
}: {
  name: string;
  icon: keyof typeof ICONS;
  children: ReactNode;
}) {
  return (
    <section className="card">
      <div className="mb-3.5 flex items-center gap-3">
        <span className="icon-tile">
          <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d={ICONS[icon]} />
          </svg>
        </span>
        <h2 className="text-xl font-bold leading-tight text-fg">{name}</h2>
      </div>
      <p className="leading-[1.75] text-muted">{children}</p>
    </section>
  );
}

/** The words of the About page, for the page and for its loading screen. */
export default function AboutBio({ name }: { name: string }) {
  return (
    // As tall as the column of links beside it, and the cards share what is left.
    <div className="flex h-full flex-col">
      <p className="about-lead">
        Hi, I&apos;m <strong>{name}</strong> — an Electronics &amp; Communication Engineering
        graduate from Al-Azhar University (Cairo, May 2026 — Cumulative Grade: Very
        Good) who fell in love with what happens below the operating system. I write
        firmware in C/C++, build device drivers from the datasheet up, and care about
        deterministic, real-time code.
      </p>

      <div className="mt-6 grid flex-1 gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Topic name="Now" icon="now">
          Since June 2026 I&apos;ve been working full-time as an Embedded Software
          Engineer &amp; PCB Designer at NiroTronix — designing schematics and PCB
          layouts in KiCad, writing C firmware for PIC, AVR and STM32, building
          automated board tests, debugging hardware/firmware integration, and
          preparing the Gerber, drill and BOM files that go to the fab.
        </Topic>
        <Topic name="Focus" icon="focus">
          My focus is automotive-grade embedded software: RTOS-based architectures,
          communication protocols (CAN, LIN, UART, SPI, I2C), and the AUTOSAR layered
          architecture. My graduation project was a V2X collision-avoidance vehicle,
          graded Excellent, and these days I&apos;m digging deeper into Embedded
          Linux — kernel fundamentals, Yocto, and Buildroot. This blog is where I
          write that part down.
        </Topic>
        <Topic name="Teaching" icon="teaching">
          When I&apos;m not shipping firmware, I teach — I&apos;ve trained 200+
          students in C and embedded systems through AZEX and Google Developer Groups
          (GDG) at my university — and I sharpen my skills in coding competitions and
          hackathons.
        </Topic>
        <Topic name="Free time" icon="time">
          In my free time I do a lot of vibe coding — I love picking up new things,
          which is really what pulled me into it in the first place. I&apos;m
          constantly building something different every few days, just to learn and
          explore.
        </Topic>
      </div>
    </div>
  );
}
