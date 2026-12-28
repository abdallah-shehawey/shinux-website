"use client";

import { useEffect } from "react";

// A code block is a diagram if Shiki tagged its <code> with the language, or if
// the chrome rehypeCodeChrome() draws around it says so.
function isMermaidBlock(block: HTMLElement): boolean {
  const code = block.querySelector("code");
  if (code?.classList.contains("language-mermaid")) return true;
  const label = block.querySelector(".code-lang");
  return label?.textContent?.trim().toLowerCase() === "mermaid";
}

// Dark is the default and carries no attribute; only `light` opts out.
const isDark = () => document.documentElement.getAttribute("data-theme") !== "light";

// Mermaid's own themes are violet boxes on yellow, or grey on grey. Drawn with the
// site's tokens instead, a diagram belongs to the page it is on. Read at draw time:
// Mermaid needs real colours, it cannot resolve a CSS variable.
function siteTheme(dark: boolean) {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(`--${name}`).trim();
  return {
    darkMode: dark,
    background: token("card"),
    primaryColor: token("bg"),
    primaryTextColor: token("fg"),
    primaryBorderColor: token("accent"),
    secondaryColor: token("card"),
    tertiaryColor: token("card"),
    tertiaryTextColor: token("muted"),
    tertiaryBorderColor: token("border"),
    lineColor: token("muted"),
    textColor: token("fg"),
    edgeLabelBackground: token("card"),
    actorLineColor: token("border"),
  };
}

// Mermaid centres a group's name on its top edge, right where the lines come in,
// so they run through the letters. In the corner it can be read.
function moveGroupNames(figure: HTMLElement) {
  for (const group of figure.querySelectorAll(".cluster")) {
    const box = group.querySelector("rect");
    const name = group.querySelector(".cluster-label");
    if (!box || !name) continue;
    const x = Number(box.getAttribute("x")) + 10;
    name.setAttribute("transform", `translate(${x} ${box.getAttribute("y")})`);
  }
}

/** Swaps every ```mermaid block in the container for the diagram it describes. */
export default function MermaidRenderer({ containerId }: { containerId: string }) {
  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const diagrams = Array.from(
      // A <pre> already inside its figure would be drawn twice.
      container.querySelectorAll<HTMLElement>("figure.code-block, pre:not(figure.code-block pre)"),
    )
      .filter(isMermaidBlock)
      .map((block) => {
        const figure = document.createElement("div");
        figure.className = "mermaid-diagram";
        return { block, figure, source: block.querySelector("code")?.textContent?.trim() ?? "" };
      })
      .filter((diagram) => diagram.source !== "");

    // The gate that makes the import below worth deferring: five of the site's
    // ~150 documents carry a diagram, and mermaid drags in cytoscape and katex
    // behind it — ~1.6 MB of JavaScript that the other ~145 pages used to
    // download to render nothing. Checking the DOM first costs a querySelector.
    if (diagrams.length === 0) return;

    let cancelled = false;
    let drawnDark: boolean | null = null;
    let serial = 0;

    async function draw() {
      const dark = isDark();
      if (dark === drawnDark) return;
      drawnDark = dark;

      const { default: mermaid } = await import("mermaid");
      const stale = () => cancelled || dark !== drawnDark;
      if (stale()) return;

      mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        themeVariables: siteTheme(dark),
        securityLevel: "strict",
        fontFamily: "inherit",
        // Otherwise a typo in one diagram appends an error drawing to <body>.
        suppressErrorRendering: true,
      });

      for (const { block, figure, source } of diagrams) {
        try {
          const { svg } = await mermaid.render(`${containerId}-diagram-${serial++}`, source);
          if (stale()) return;
          figure.innerHTML = svg;
          moveGroupNames(figure);
          if (block.isConnected) block.replaceWith(figure);
        } catch (err) {
          // Whatever cannot be drawn stays on the page as its own source.
          console.error("Mermaid could not draw a diagram:", err);
        }
      }
    }

    void draw();

    // The colours are baked into the SVG, so a theme switch needs a new drawing:
    // the dark one is pale text on a page that has just turned white.
    const themeObserver = new MutationObserver(() => void draw());
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    return () => {
      cancelled = true;
      themeObserver.disconnect();
      for (const { block, figure } of diagrams) {
        if (figure.isConnected) figure.replaceWith(block);
      }
    };
  }, [containerId]);

  return null;
}
