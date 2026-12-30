"use client";

import { useId, useState } from "react";
import Link from "./Link";

function StatTile({ label, count, href }: { label: string; count: number; href: string }) {
  return count > 0 ? (
    <Link
      href={href}
      className="card row-card flex flex-col items-center gap-1 px-2! py-6 text-center"
    >
      <span className="font-display text-3xl font-bold tabular-nums text-accent">{count}</span>
      <span className="text-sm text-muted">{label}</span>
    </Link>
  ) : (
    <div className="card flex flex-col items-center gap-1 px-2! py-6 text-center opacity-50">
      <span className="font-display text-3xl font-bold tabular-nums text-muted">0</span>
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}

export default function ProfileStats({
  username,
  articlesCount,
  tutorialsCount,
  questionsCount,
  answersCount,
}: {
  username: string;
  articlesCount: number;
  tutorialsCount: number;
  questionsCount: number;
  answersCount: number;
}) {
  const [qaOpen, setQaOpen] = useState(false);
  const qaId = useId();
  const qaTotal = questionsCount + answersCount;

  return (
    <div className="mt-10">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatTile label="Articles" count={articlesCount} href={`/u/${username}/articles`} />
        <StatTile label="Tutorials" count={tutorialsCount} href={`/u/${username}/tutorials`} />

        {qaTotal > 0 ? (
          <button
            type="button"
            onClick={() => setQaOpen((v) => !v)}
            aria-expanded={qaOpen}
            aria-controls={qaId}
            className="card row-card flex flex-col items-center gap-1 px-2! py-6 text-center"
          >
            <span className="font-display text-3xl font-bold tabular-nums text-accent">{qaTotal}</span>
            <span className="flex items-center gap-1 text-sm text-muted">
              Q&amp;A
              <svg
                viewBox="0 0 24 24"
                className={`h-3.5 w-3.5 transition-transform ${qaOpen ? "rotate-180" : ""}`}
                aria-hidden
              >
                <path fill="currentColor" d="M7 10l5 5 5-5z" />
              </svg>
            </span>
          </button>
        ) : (
          <div className="card flex flex-col items-center gap-1 px-2! py-6 text-center opacity-50">
            <span className="font-display text-3xl font-bold tabular-nums text-muted">0</span>
            <span className="text-sm text-muted">Q&amp;A</span>
          </div>
        )}
      </div>

      {/* inert while closed: the tiles inside are only clipped, not gone, and
          would still be tabbed to and read out. */}
      <div
        id={qaId}
        inert={!qaOpen}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          qaOpen ? "mt-4 grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <StatTile
              label="Questions asked"
              count={questionsCount}
              href={`/u/${username}/questions/asked`}
            />
            <StatTile
              label="Answers given"
              count={answersCount}
              href={`/u/${username}/questions/answered`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
