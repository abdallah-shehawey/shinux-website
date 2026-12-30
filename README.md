<div align="center">

# shinux — Linux Blog & Q&A Platform

A modern Linux technical blog, structured tutorial platform, and community Q&A engine built with **Next.js 16**, **Supabase**, and **Tailwind CSS**.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_+_RLS-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)

**Live Demo:** [shinux.vercel.app](https://shinux.vercel.app)

</div>

> 📖 **Setup Guide**: See **[SETUP.md](./SETUP.md)** for a detailed step-by-step setup and Supabase migration guide (written in Arabic).

---

## ✨ Features

- **Articles** — Markdown-based articles with syntax-highlighted code blocks, automatic Table of Contents, estimated reading time, related content recommendations, and an RSS feed.
- **Tutorial Tracks** — Multi-lesson tutorial series (Ansible, Docker, Git, Linux Administration, System Programming, Yocto, etc.) with lesson ordering and track navigation.
- **Mermaid Diagrams** — Live client-side rendering for ```` ```mermaid ```` fenced blocks, loaded only on pages that contain one (see [Mermaid Diagrams](#-mermaid-diagrams)).
- **Community Q&A System** — Authenticated users can ask (admin-moderated) and answer questions with nested replies, upvoting, tagging, search, and real-time + email notifications.
- **Authentication & User Profiles** — Supabase Auth (GitHub, Google, Email Magic Link) with public user profile pages (`/u/[username]`).
- **Privacy by Architecture** — Anonymous question submission guaranteed at the PostgreSQL database level using Row Level Security (RLS) views.
- **Installable** — A web app manifest, so the site can be added to a home screen and opens in its own window. No service worker and no offline mode: it needs the network like any other site.
- **Bilingual Support (EN / AR)** — English UI chrome with native support for both English (LTR) and Arabic (RTL) articles with language-specific typography.
- **SEO & Social Optimization** — Dynamic `sitemap.xml`, `robots.txt`, canonical URLs, a static OpenGraph card, and JSON-LD structured data (`WebSite`, `Article`, `QAPage`, `ProfilePage`, breadcrumbs).

## 🧱 Tech Stack

| Area | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, TypeScript) |
| **Styling** | Tailwind CSS v4, dark mode by default (cookie-based theme state) |
| **Content Pipeline** | Markdown → `unified` / `remark` / `rehype` + [Shiki](https://shiki.style) (dual light/dark themes) |
| **Diagrams** | [Mermaid](https://mermaid.js.org) v11 (client-side, lazily loaded per page) |
| **Backend & Auth** | Supabase (PostgreSQL + RLS, Auth, Storage) |
| **Typography** | Inter (UI/English), IBM Plex Sans Arabic (Arabic), JetBrains Mono (Code) |
| **Deployment** | Vercel |

## 📚 Content Structure

Articles are managed as flat Markdown files, while tutorials are grouped into tracks:

```
content/
├── articles/           # Flat directory of Markdown articles (filename = URL slug)
└── tutorials/
    ├── <track>/_index.md    # Track metadata
    └── <track>/<lesson>.md  # Ordered track lessons
```

**Supported Tutorial Tracks:** Ansible · Docker · Git & GitHub · Linux Administration · Linux Desktop Setup · System Programming · Raspberry Pi Interfacing · Shell Scripting · QEMU · Yocto.

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `20.9` or newer (Next.js 16 requirement)
- **Package Manager**: `npm`
- **Supabase Project**: Free tier or self-hosted Supabase instance

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/abdallah-shehawey/shinux-website.git
cd shinux-website

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local   # Fill in Supabase keys & site URL

# 4. Run the development server
npm run dev                  # Available at http://localhost:3000
```

### Available Scripts

| Script | Action |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Build application for production |
| `npm start` | Serve production build |
| `npm run lint` | Run ESLint static analysis |
| `npm run typecheck` | Check types without building |
| `npm test` | Run the unit tests (no network, no database) |
| `npm run test:rls` | Run the integration tests for the Supabase RLS privacy rules — against the project in `.env.local` |

> 💡 **Filesystem Note:** Build the project on a POSIX filesystem (`ext4` / `APFS`). NTFS/FUSE mounts can cause Next.js build crashes (`SIGBUS` on `mmap`).

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key (server-only; used for seed scripts) |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Canonical site URL (e.g. `http://localhost:3000` or production domain) |

See [`.env.example`](./.env.example) for template.

## 🗄️ Database & Supabase Setup

Database schema, security policies, and triggers are versioned under [`supabase/migrations/`](./supabase/migrations):

1. Copy `.env.example` to `.env.local` and set your Supabase API credentials.
2. Execute **every** migration file in numerical order, starting with `0001_init.sql`, in the Supabase SQL Editor.
3. Enable GitHub and Google OAuth providers in **Authentication → Providers**.
4. Promote an initial user to admin:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE username = 'your-username';
   ```
5. (Optional) Seed initial FAQ entries: `node scripts/seed-faq.mjs`.

For a full step-by-step walkthrough, refer to **[SETUP.md](./SETUP.md)**.

## ✍️ Content Authoring

### Adding an Article

Create a Markdown file under `content/articles/your-slug.md` with YAML frontmatter:

```markdown
---
title: "Article Title Here"
description: "Brief summary for search results and social previews."
date: 2026-07-17
tags: [linux, devops]
locale: en          # Use 'en' for LTR English or 'ar' for RTL Arabic
draft: false        # Set to true to restrict to local development
author: username    # Must match an author username or defaults to site owner
---

Article body in Markdown...
```

### Adding a Tutorial Lesson

Add a `.md` file inside `content/tutorials/<track-name>/`. Specify `order: <number>` in the frontmatter to define lesson sequence within the track.

### Renaming an Account

Any user can change their username from **My account**, and it takes effect immediately with no maintenance step: `/u/<new>` goes live, `/u/<old>` starts returning 404, and the old handle is **released** — no redirect, no reservation, the next person to type it into the username field gets it.

Everything published moves with the account:

| | Followed by | Survives a rename |
| --- | --- | --- |
| Questions, answers, replies | `profiles(id)` | Directly — they never referenced the handle |
| Articles, lessons | `author:` frontmatter (a handle, stored in git) | Via `content_author_handles` |

That table ([`0017_released_handles.sql`](./supabase/migrations/0017_released_handles.sql)) is written by a trigger whenever a username changes: it records `released handle → account`, and the byline resolver consults it before live usernames. Attribution only — it never affects routing, so the handle stays a 404 and stays claimable. If someone else later takes it, their profile lives at that URL while the older work still credits the person who wrote it.

Handles released before that migration existed leave no trace; reconnect them with the backfill snippet at the bottom of the migration file.

## 📊 Mermaid Diagrams

Mermaid diagrams can be written directly in Markdown fenced code blocks:

````markdown
```mermaid
flowchart LR
    A[Client] -->|HTTP| B[Server]
```
````

Diagrams are rendered client-side, and the Mermaid library is loaded only on the article and lesson pages that actually contain one. See [`src/components/MermaidRenderer.tsx`](./src/components/MermaidRenderer.tsx).

## 📴 Installable, But No Offline Mode

The site ships a web app manifest, so it can be installed to a home screen and opens in its own window. It has **no service worker**: an installed copy is the site in a window, it caches nothing, and it needs the network exactly like a browser tab does. Chrome reports no installability errors without one (verified via `Page.getInstallabilityErrors`).

It used to be a PWA. The first version of the Service Worker walked the whole `sitemap.xml` on every visitor's first load and fetched each page twice (document + RSC flight) — roughly 348 server-side requests per reader, repeated on every worker version bump, which was by far the largest source of hosting cost on the site. That bulk precache was removed first, then the rest of the worker with it.

Two pieces of demolition remain and must keep shipping for now:

- [`public/sw.js`](./public/sw.js) is a **tombstone worker**: it deletes every cache and unregisters itself. It cannot simply be deleted, because a 404 on a registered worker's script leaves the *old* worker installed and in control — visitors would stay pinned to a cached copy of the site indefinitely.
- [`src/components/ServiceWorkerCleanup.tsx`](./src/components/ServiceWorkerCleanup.tsx) does the same from inside the page, for browsers that have not re-checked the script yet.

Both can be deleted once no visitor can plausibly still have the old worker installed. **Do not reintroduce a Service Worker or a precache.**

## 🧪 Testing

```bash
npm test
```

Runs the unit tests: mentions, safe redirects, JSON-LD escaping, search query building, text direction in mixed Arabic and English, and how Markdown handles it and picture sizes. They need no network and no keys.

The Row Level Security (RLS) integration tests are separate, because RLS cannot be meaningfully mocked:

```bash
npm run test:rls
```

> ⚠️ They create temporary users and rows in the Supabase project that `.env.local` points at. Use a test project, not the production one.

Verifies that querying `questions_public` anonymously never exposes user identity data and that sensitive tables remain protected by RLS rules.

## 🚢 Deployment

Optimized for deployment on **Vercel**:

1. Push repository to GitHub/GitLab.
2. Import project into Vercel.
3. Configure Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`).
4. Deploy.

## 📁 Project Structure

```
content/          # Markdown articles & tutorial tracks
public/           # Icons and the tombstone sw.js (see "Installable, But No Offline Mode")
scripts/          # Maintenance, seeding, and import scripts
supabase/         # PostgreSQL migrations (RLS, views, functions)
tests/            # Vitest unit tests, and the RLS integration tests in tests/rls
src/
├── app/          # Next.js App Router pages, APIs, and layouts
├── components/   # React UI components
└── lib/          # Markdown parser, Supabase clients, and data utilities
```

## 📦 GitHub Container Registry

A tested Linux amd64 image is published to [GitHub Packages](https://github.com/abdallah-shehawey/shinux-website/pkgs/container/shinux-website) on each push to `main`. `latest` follows `main`; `sha-<commit>` identifies an exact build. Version tags (`v*`) also publish a versioned image.

```sh
docker run --rm -p 8080:3000 ghcr.io/abdallah-shehawey/shinux-website:latest
```

Open http://localhost:8080. On first publication GitHub makes packages private; the owner can make the package public in its package settings. Private images require a GitHub token with `read:packages`.

Public client configuration is compiled into the image. The publish workflow reads these GitHub Actions repository **variables**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`

To use your own backend, build from source and supply these values with `docker build --build-arg NAME=value ... -t shinux-website .`. Server-only secrets belong in `docker run --env-file /path/to/runtime.env ...`, never build arguments. Local `.env` files and private keys are excluded from the build context.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
