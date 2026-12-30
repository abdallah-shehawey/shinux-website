"use client";

import { useEffect, useState } from "react";
import { BidiBlock } from "@/components/BidiText";
import Modal from "@/components/Modal";

/** Opens an article's pictures full size, by click or from the keyboard. */
export default function ArticleImageZoom({ containerId }: { containerId: string }) {
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    // A picture inside a link already goes somewhere when it is clicked.
    const images = Array.from(container.querySelectorAll<HTMLImageElement>("img")).filter(
      (img) => !img.closest("a"),
    );

    const open = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
      }
      const img = event.currentTarget as HTMLImageElement;
      setImage({ src: img.src, alt: img.alt });
    };

    for (const img of images) {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", img.alt ? `Enlarge image: ${img.alt}` : "Enlarge image");
      img.addEventListener("click", open);
      img.addEventListener("keydown", open);
    }
    return () => {
      for (const img of images) {
        img.removeEventListener("click", open);
        img.removeEventListener("keydown", open);
      }
    };
  }, [containerId]);

  if (!image) return null;

  const close = () => setImage(null);

  return (
    <Modal label="Enlarged image" onClose={close} className="modal modal-image">
      <button
        type="button"
        onClick={close}
        aria-label="Close enlarged image"
        className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-black"
      >
        <span aria-hidden>&#10005;</span>
      </button>
      {/* Deliberately a plain <img>, not next/image. The src is copied from an
          arbitrary <img> inside rendered markdown, so its host is unknown at
          build time and next/image would throw for any host missing from
          images.remotePatterns (none are configured). The browser has already
          downloaded and decoded this exact image for the in-article copy, so
          the optimizer would add a round trip rather than save one. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} />
      {image.alt && (
        <BidiBlock text={image.alt} className="mt-3 px-4 text-center text-sm text-muted" />
      )}
    </Modal>
  );
}
