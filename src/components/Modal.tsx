"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * A modal on the browser's own <dialog>. Mount it to open it, unmount it to
 * close it.
 *
 * showModal() does the parts a hand-built overlay tends to miss: focus moves in
 * and goes back to whatever opened it, Tab stays inside, Escape closes it, and
 * the page behind cannot be reached. Only the scroll lock is ours.
 */
export default function Modal({
  label,
  onClose,
  initialFocus,
  dir,
  className,
  children,
}: {
  label: string;
  onClose: () => void;
  /** Selector for what to focus on opening. Defaults to the first control. */
  initialFocus?: string;
  /** Set it when the panel must not mirror inside an Arabic page. */
  dir?: "ltr" | "rtl";
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // A layout effect, so close() reaches the element while it is still in the
  // document. Removing an open dialog leaves focus stranded on <body>.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    if (initialFocus) dialog.querySelector<HTMLElement>(initialFocus)?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [initialFocus]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      dir={dir}
      className={className}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // A click on the backdrop is reported on the dialog itself.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
