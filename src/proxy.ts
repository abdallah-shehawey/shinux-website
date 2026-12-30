import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { profileHandleFromPath } from "@/lib/route-access";

// Refreshes the Supabase auth session cookie before routes that use it.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // No auth cookie at all → nothing to refresh. Skipping the Supabase Auth
  // round trip here saves ~a network hop on EVERY anonymous page view.
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  if (!hasAuthCookie) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    },
  );

  // Touching the session is what actually triggers the refresh.
  const { data: { user } } = await supabase.auth.getUser();

  const username = profileHandleFromPath(request.nextUrl.pathname);
  if (!user || !username || (request.method !== "GET" && request.method !== "HEAD")) {
    return response;
  }

  const { data: ownProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .eq("username", username)
    .maybeSingle();
  if (!ownProfile) return response;

  const redirect = NextResponse.redirect(new URL("/me", request.url));
  redirect.headers.set("Cache-Control", "private, no-store");
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

// Only the routes that check the session on the server. This used to be
// a negated catch-all ("everything except static assets"), which meant the
// proxy ran on every page, every RSC flight and every prefetch — hundreds of
// billed invocations per visitor for a function that had nothing to do on all
// but a handful of them.
//
// The refresh cookie survives untouched while someone reads articles,
// and the browser client (src/lib/supabase/client.ts, behind useSession)
// refreshes itself independently — so the header never goes stale either. The
// session is renewed the moment a route below is hit.
export const config = {
  matcher: [
    "/me/:path*",
    "/admin/:path*",
    "/ask/:path*",
    "/login/:path*",
    "/welcome/:path*",
    "/auth/:path*",
    // Public profiles stay prerendered and anonymous readers skip Proxy.
    // Supabase can store the auth cookie in numbered chunks.
    {
      source: "/u/:username",
      has: [{
        type: "header",
        key: "cookie",
        value: "(?:.*;\\s*)?sb-[\\w-]+-auth-token(?:\\.\\d+)?=[^;]+(?:;.*)?",
      }],
    },
    // The question DETAIL page renders upvote/edit state per user. `:slug+`
    // requires at least one segment, so the (static) /questions listing itself
    // is left alone.
    "/questions/:slug+",
    "/api/render-markdown",
  ],
};
