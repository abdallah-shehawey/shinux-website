"use client";

import { useEffect, useRef, useState } from "react";
import { loadClient } from "@/lib/supabase/lazy";
import Arrow from "./Arrow";

export interface DragReorderListProps<T> {
  initialItems: T[];
  getId: (item: T) => string;
  /** The page as every visitor sees it — a full grid/list of cards. */
  renderNormal: (items: T[]) => React.ReactNode;
  /** Whether this is the list the order belongs to: an admin, and nothing filtered out. */
  canReorder: boolean;
  /** Switched on by the ReorderButton beside the search box. */
  reordering: boolean;
  /** The same card used in renderNormal, rendered draggable while reordering. */
  renderCard: (item: T) => React.ReactNode;
  /** Grid container classes, shared between the normal and reordering views. */
  gridClassName: string;
  /** Table + column the position upsert writes to, e.g. "article_order" / "slug". */
  table: string;
  idColumn: string;
  /** Called after the order is saved successfully (e.g. to bust server caches). */
  onPersisted?: () => void;
}

// Distance from the top/bottom of the *viewport* (not the grid) that triggers
// auto-scroll while dragging, and the fastest scroll speed right at the edge.
const AUTO_SCROLL_EDGE = 120;
const AUTO_SCROLL_MAX_SPEED = 18;

/**
 * A list an admin can put in another order.
 *
 * Until they switch that on it is the plain grid, for an admin too: who is reading is
 * only known a moment after the page is up, and a grid that is built again at that
 * moment is one that flickers.
 */
export default function DragReorderList<T>({
  initialItems,
  renderNormal,
  canReorder,
  reordering,
  ...editor
}: DragReorderListProps<T>) {
  // The page keeps the order it was sent with until it is loaded again.
  const [saved, setSaved] = useState<T[] | null>(null);
  const items = (canReorder && saved) || initialItems;
  if (!canReorder || !reordering) return renderNormal(items);
  return <Editor initialItems={items} onReorder={setSaved} {...editor} />;
}

type EditorProps<T> = Omit<DragReorderListProps<T>, "renderNormal" | "canReorder" | "reordering"> & {
  onReorder: (items: T[]) => void;
};

// Native HTML5 drag-and-drop — no extra dependency. Admin-only in practice
// (the toggle button is only ever rendered when the viewer is an admin), but RLS
// is still what actually enforces the write on the server, same as every other
// admin mutation in this app.
function Editor<T>({
  initialItems,
  getId,
  renderCard,
  gridClassName,
  table,
  idColumn,
  onPersisted,
  onReorder,
}: EditorProps<T>) {
  const [items, setItems] = useState(initialItems);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const scrollSpeedRef = useRef(0);
  // The rendered card node per item id, so the drag ghost can be a picture of
  // the card itself rather than whatever the browser picks (see onDragStart).
  const cardRefs = useRef(new Map<string, HTMLDivElement>());

  // Auto-scroll the page while a card is dragged near the top/bottom edge of
  // the viewport — a reorderable grid is routinely taller than the screen.
  useEffect(() => {
    function onWindowDragOver(e: DragEvent) {
      const y = e.clientY;
      if (y < AUTO_SCROLL_EDGE) {
        scrollSpeedRef.current = -AUTO_SCROLL_MAX_SPEED * (1 - y / AUTO_SCROLL_EDGE);
      } else if (y > window.innerHeight - AUTO_SCROLL_EDGE) {
        scrollSpeedRef.current =
          AUTO_SCROLL_MAX_SPEED * (1 - (window.innerHeight - y) / AUTO_SCROLL_EDGE);
      } else {
        scrollSpeedRef.current = 0;
      }
    }
    function stopScrolling() {
      scrollSpeedRef.current = 0;
    }

    let raf = requestAnimationFrame(function tick() {
      if (scrollSpeedRef.current) window.scrollBy(0, scrollSpeedRef.current);
      raf = requestAnimationFrame(tick);
    });

    window.addEventListener("dragover", onWindowDragOver);
    window.addEventListener("dragend", stopScrolling);
    window.addEventListener("drop", stopScrolling);
    return () => {
      window.removeEventListener("dragover", onWindowDragOver);
      window.removeEventListener("dragend", stopScrolling);
      window.removeEventListener("drop", stopScrolling);
      cancelAnimationFrame(raf);
      scrollSpeedRef.current = 0;
    };
  }, []);

  async function persist(next: T[]) {
    onReorder(next);
    setSaving(true);
    setErrorMessage("");
    const supabase = await loadClient();
    const { error } = await supabase
      .from(table)
      .upsert(next.map((item, i) => ({ [idColumn]: getId(item), position: i })));
    setSaving(false);
    if (error) setErrorMessage(error.message);
    else onPersisted?.();
  }

  // Every card contains a full-cover <a> (the link that opens the article /
  // question / track). Left to itself the browser treats that anchor as the
  // drag source and shows its generic link-or-file icon as the ghost, which is
  // what made dragging look like dragging a file around. Two things fix it:
  // the card content is pointer-events-none while reordering (so the wrapper,
  // not the anchor, is always the drag source), and the ghost is explicitly set
  // to a snapshot of the card, grabbed under the cursor where it was picked up.
  // setData() is also required for Firefox to start a drag at all.
  function onDragStart(e: React.DragEvent<HTMLDivElement>, index: number, id: string) {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
    const card = cardRefs.current.get(id);
    if (card) {
      const rect = card.getBoundingClientRect();
      e.dataTransfer.setDragImage(card, e.clientX - rect.left, e.clientY - rect.top);
    }
  }

  function onDrop(targetIndex: number) {
    setOverIndex(null);
    if (dragIndex === null || dragIndex === targetIndex) return;
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    setItems(next);
    setDragIndex(null);
    persist(next);
  }

  // Touch-friendly primary reordering path — native HTML5 drag-and-drop
  // doesn't work on touch devices, and the admin administers from a phone.
  function move(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setItems(next);
    persist(next);
  }

  return (
    <div>
      <p role="status" className="mb-4 text-sm text-muted">
        {saving ? "Saving…" : "Drag a card, or use its arrows. This is the order everyone sees."}
      </p>

      {errorMessage && <p role="alert" className="mb-3 text-sm text-danger">{errorMessage}</p>}

      <div className={gridClassName}>
        {items.map((item, i) => {
          const id = getId(item);
          return (
            <div
              key={id}
              draggable
              onDragStart={(e) => onDragStart(e, i, id)}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => setOverIndex(i)}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDrop={() => onDrop(i)}
              className="reorder-item"
              data-state={
                dragIndex === i
                  ? "dragged"
                  : overIndex === i && dragIndex !== null
                    ? "target"
                    : undefined
              }
            >
              <div className="reorder-bar">
                <span aria-hidden>⠿</span>
                <span>{i + 1}</span>
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                  className="icon-btn ms-auto"
                >
                  <Arrow to="up" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  aria-label="Move down"
                  className="icon-btn"
                >
                  <Arrow to="down" />
                </button>
              </div>
              {/* Inert while reordering: the card's links must not swallow
                  the drag (see onDragStart) or navigate on a mis-tap. */}
              <div
                ref={(node) => {
                  if (node) cardRefs.current.set(id, node);
                  else cardRefs.current.delete(id);
                }}
                className="pointer-events-none flex-1 select-none"
              >
                {renderCard(item)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
