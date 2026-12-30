"use client";

import TrackCard from "./TrackCard";
import DragReorderList from "./DragReorderList";
import { revalidateTutorialCaches } from "@/lib/revalidate-tutorials";
import type { TrackMeta } from "@/lib/tutorials";
import type { Author } from "@/lib/site";

export default function TutorialReorderGrid({
  initialItems,
  authors,
  canReorder,
  reordering,
}: {
  initialItems: TrackMeta[];
  authors: Record<string, Author>;
  canReorder: boolean;
  reordering: boolean;
}) {
  const gridClassName = "grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3";

  const grid = (items: TrackMeta[]) => (
    <div className={`reveal ${gridClassName}`}>
      {items.map((track) => (
        <TrackCard key={track.slug} track={track} authors={authors} />
      ))}
    </div>
  );

  return (
    <DragReorderList
      initialItems={initialItems}
      getId={(t) => t.slug}
      table="tutorial_track_order"
      idColumn="slug"
      onPersisted={() => void revalidateTutorialCaches()}
      gridClassName={gridClassName}
      renderNormal={grid}
      canReorder={canReorder}
      reordering={reordering}
      renderCard={(item) => <TrackCard track={item} authors={authors} />}
    />
  );
}
