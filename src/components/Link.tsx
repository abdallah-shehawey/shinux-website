import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * The site's link: next/link with its own prefetching switched off.
 *
 * Left on its default, next/link downloads the whole page behind every link
 * the moment that link scrolls into view. The header alone links to six pages
 * and the home page to all of them again, so a visitor who came to read one
 * page was sent the entire front of the site along with it.
 *
 * Here a page is downloaded when the visitor goes to it. PrefetchOnIntent gives
 * that a head start by fetching the one link being pointed at, touched or
 * tabbed to, and NavigationPending puts the page's skeleton up when the click
 * still has to wait.
 *
 * Import this one, not next/link, or the default comes back for that link.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink {...props} prefetch={false} />;
}
