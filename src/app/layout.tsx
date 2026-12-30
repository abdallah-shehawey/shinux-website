import type { Metadata, Viewport } from "next";
import { Barlow, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site, siteUrl } from "@/lib/site";
import { feedAlternate } from "@/lib/metadata";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ThemeScript } from "@/components/ThemeScript";
import { CleanUrlScript } from "@/components/CleanUrlScript";
import ServiceWorkerCleanup from "@/components/ServiceWorkerCleanup";
import ScrollMemory from "@/components/ScrollMemory";
import PrefetchOnIntent from "@/components/PrefetchOnIntent";
import ScrollReveal from "@/components/ScrollReveal";
import NavigationPendingProvider from "@/components/NavigationPending";
import NavigationSkeleton from "@/components/NavigationSkeleton";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Titles only, and only the one weight they are set in.
const barlow = Barlow({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-barlow",
  display: "swap",
});

// The Arabic font is not here: next/font would download it on every page, English
// ones included. See "IBM Plex Sans Arabic" in globals.css and src/lib/arabic-font.ts.

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

// A single, non-media theme-color: the browser/PWA chrome must follow the theme
// the user picked in the app (the `theme` cookie), not the OS preference — with
// media-keyed values a light page on a dark phone kept a black status bar.
// ThemeScript rewrites this before first paint and ThemeToggle keeps it in sync;
// the value here is the dark default the site ships with.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#010409",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  // Installability only. The manifest is what lets someone add the site to
  // their home screen and open it in its own window — it caches nothing and
  // costs nothing to serve. Offline support is a separate thing entirely, and
  // this site does not have it: there is no service worker (see
  // ServiceWorkerCleanup.tsx), so an installed copy is the site in a window
  // and needs the network exactly like the browser tab does.
  manifest: "/manifest.webmanifest",
  // No canonical here on purpose: it would be inherited, and every page that
  // forgot its own would tell search engines it is a copy of the home page.
  // Pages get theirs from pageMetadata() in src/lib/metadata.ts.
  alternates: { types: feedAlternate },
  // Link previews (WhatsApp / Telegram / Facebook / X …). The image itself is
  // the static card at src/app/opengraph-image.png (file convention — Next
  // fills in og:image and twitter:image, their size/type, and the alt text from
  // opengraph-image.alt.txt). These fields make the title/description/card
  // render correctly across platforms; twitter.card = "summary_large_image"
  // forces X to show the big preview, not a tiny one.
  openGraph: {
    type: "website",
    siteName: site.name,
    title: { default: site.name, template: `%s · ${site.name}` },
    description: site.description,
    url: siteUrl,
    // The shell (and the card) are English — <html lang> says the same.
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: { default: site.name, template: `%s · ${site.name}` },
    description: site.description,
  },
  // iOS has no install prompt: Safari's "Add to Home Screen" reads these,
  // which is what opens the installed copy without browser chrome.
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: site.name,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // No theme class on <html>: React rewrites this className on the first client
  // render, which silently reverted the visitor's choice (the home page went
  // back to dark ~13ms after DOMContentLoaded). The theme is a `data-theme`
  // attribute owned by ThemeScript instead — dark is the default and needs no
  // attribute. See ThemeScript for the full story.
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${barlow.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
        <CleanUrlScript />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-fg">
        {/* Wraps the header too, not just the page: from the click on, the nav lights
            the tab being opened. `children` stays a server-rendered slot throughout —
            NavigationSkeleton only decides what is seen while the next one is on its
            way, and how the two change places. */}
        <NavigationPendingProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          {/* tabIndex makes it a place focus can land, which is the whole job of
              the link above; the ring would only outline the entire page. */}
          <main id="main" tabIndex={-1} className="flex-1 scroll-mt-14 bg-bg outline-none">
            <NavigationSkeleton>{children}</NavigationSkeleton>
          </main>
          <Footer />
          <ScrollReveal />
        </NavigationPendingProvider>
        <ScrollMemory />
        {/* Warms a route the moment the reader points at it. No link is
            prefetched before that, so without this every first click would
            pay a full round trip staring at a skeleton. */}
        <PrefetchOnIntent />
        <ServiceWorkerCleanup />
        <Analytics />
      </body>
    </html>
  );
}
