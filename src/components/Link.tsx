"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import type { PagePreview } from "@/lib/page-preview";
import { useNavigate } from "./NavigationPending";

type Props = Omit<ComponentProps<typeof NextLink>, "href" | "onNavigate" | "prefetch"> & {
  href: string;
  /** What is known here of the page behind it, for the time until it is on screen. */
  page?: PagePreview;
};

/**
 * The site's link: next/link with its own prefetching switched off, and its navigation
 * handed to NavigationPending, which shows that the page is on its way.
 *
 * Left on its default, next/link downloads the whole page behind every link
 * the moment that link scrolls into view. The header alone links to six pages
 * and the home page to all of them again, so a visitor who came to read one
 * page was sent the entire front of the site along with it.
 *
 * Here a page is downloaded when the visitor goes to it. PrefetchOnIntent gives
 * that a head start by fetching the one link being pointed at, touched or
 * tabbed to.
 *
 * Import this one, not next/link, or the default comes back for that link.
 */
export default function Link({ page, ...props }: Props) {
  const navigate = useNavigate();
  return (
    <NextLink
      {...props}
      prefetch={false}
      // Only for a click that next/link would have handled itself: not one that opens a
      // new tab, and not a link to another site.
      onNavigate={(event) => {
        event.preventDefault();
        navigate(props.href, {
          replace: props.replace,
          scroll: props.scroll,
          page,
        });
      }}
    />
  );
}
