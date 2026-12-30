"use client";

import { useCallback, useEffect, useRef } from "react";

// Closes an open dropdown/drawer on an outside click, Escape, or the
// browser/hardware back button. Back-button support works by pushing a
// same-URL history entry while open, so pressing back pops that entry
// (closing the UI) instead of navigating to the previous page.
//
// Returns `dismiss`: call it from any in-panel link/button that itself
// navigates (e.g. a Link's `onClick`). Popping the trapped entry with
// `history.back()` there would race the link's own navigation — the router drops
// whatever it was opening when a history step comes in — and silently swallow it.
// `dismiss` leaves the entry where it is, and the navigation takes it over (see
// `navigate` in NavigationPending). The same goes for a press on a link outside.
export function useDismissOnOutsideOrBack(
  open: boolean,
  onClose: () => void,
  ref: React.RefObject<HTMLElement | null>,
) {
  const pushedRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const dismiss = useCallback(() => {
    pushedRef.current = false;
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (!open) return;

    // One left over from the last time it was open will do.
    if (history.state?.dismissable !== true) history.pushState({ dismissable: true }, "");
    pushedRef.current = true;

    // Outside click / Escape: nothing else navigates at the same time, so
    // popping the trapped entry with `back()` is safe and leaves no residue.
    function closeAndPop() {
      pushedRef.current = false;
      history.back();
      onCloseRef.current();
    }

    function onClickOutside(e: MouseEvent) {
      const target = e.target as Element;
      if (!ref.current || ref.current.contains(target)) return;
      if (target.closest?.("a[href]")) dismiss();
      else closeAndPop();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeAndPop();
    }
    function onPopState() {
      // The back button already popped the entry itself.
      pushedRef.current = false;
      onCloseRef.current();
    }

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
      // Reached when `open` flipped to false through some path other than
      // the handlers above (e.g. a caller that closes without calling
      // `dismiss()`). The entry stays for the next navigation to take over —
      // `back()` would not be safe alongside one.
      pushedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return dismiss;
}
