import type { NextConfig } from "next";
import { siteUrl } from "./src/lib/site";

// Where the site actually lives now. Same precedence as everywhere else, so a
// preview deployment pointed elsewhere redirects to itself, not to production.
const canonicalOrigin = new URL(siteUrl).origin;

// Domains the site used to answer on. They stay pointed at the Vercel project
// so old links keep resolving — this is what turns them into a one-hop move
// instead of a second, competing copy of the site.
const LEGACY_HOSTS = ["shehaweyblog.vercel.app"].filter(
  (host) => host !== new URL(canonicalOrigin).host,
);

// Sent with every response. The policy only closes doors the site never uses —
// plugins, a rewritten <base>, being framed by another site — and deliberately
// says nothing about scripts or styles: the theme script and Next's own inline
// bootstrap would need a per-request nonce, and a nonce makes every page dynamic.
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  ...(process.env.CONTAINER_BUILD === "1" ? { output: "standalone" as const } : {}),
  poweredByHeader: false,
  experimental: {
    // How long the CLIENT router may reuse an already-fetched route before a
    // click has to go back to the network. The tabs are statically prerendered
    // and their content changes a few times a week, so 30 minutes of reuse
    // makes every revisit within a session instant at zero network cost —
    // which matters far more here than shaving minutes off how quickly an edit
    // shows up mid-session (a reload still picks it up immediately).
    //
    // `dynamic` stays short: /me and /admin are per-user and must not be served
    // from a stale client cache just because they were visited recently.
    staleTimes: {
      dynamic: 30,
      static: 1800,
    },
  },
  // Uploaded profile photos, which src/components/UserPhoto.tsx shows resized. The
  // address ends in a new ?v= after every upload: that is why `search` is left open
  // here, and why a resized copy can be kept for a week instead of four hours.
  images: {
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol === "http:" ? "http" : "https",
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: "/storage/v1/object/public/avatars/**",
          },
        ]
      : [],
    minimumCacheTTL: 7 * 24 * 60 * 60,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // A new version of a font gets a new file name, so a browser can keep this one.
      {
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    return [
      // ── the shehaweyblog -> shinux move ──────────────────────────────────
      // The old domain is still an alias on the Vercel project and answers
      // 200, so without this every previously shared link serves a full second
      // copy of the site: duplicate content for crawlers, and the retired name
      // sitting in the address bar. A permanent redirect retires it without
      // breaking anything already shared — removing the alias outright would
      // instead 404 every one of those links.
      //
      // This belongs here rather than in src/proxy.ts: that matcher is
      // deliberately narrow (see the note at the bottom of it) and widening it
      // to cover every path would cost a function invocation on every request.
      // Redirects are resolved before any of that runs.
      //
      // Listed first so an old link to a moved tutorial lands on the new host
      // and then follows the path redirects below.
      ...LEGACY_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${canonicalOrigin}/:path*`,
        permanent: true,
      })),
      {
        source: "/tutorials/linux-desktop-setup/automating-system-updates",
        destination: "/tutorials/scripts/automating-system-updates",
        permanent: true,
      },
      {
        source: "/tutorials/linux-desktop-setup/google-meet-cli-launcher",
        destination: "/tutorials/scripts/google-meet-cli-launcher",
        permanent: true,
      },
      {
        source: "/tutorials/linux-desktop-setup/vidtime-a-tiny-cli-for-video-duration",
        destination: "/tutorials/scripts/vidtime-a-tiny-cli-for-video-duration",
        permanent: true,
      },
      {
        source: "/tutorials/linux-desktop-setup/smart-file-renaming-and-writing-custom-man-pages",
        destination: "/tutorials/scripts/smart-file-renaming-and-padnum",
        permanent: true,
      },
      {
        source: "/tutorials/linux-desktop-setup/automating-meeting-downloads-and-cloud-uploads",
        destination: "/tutorials/scripts/automating-meeting-downloads-and-cloud-uploads",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
