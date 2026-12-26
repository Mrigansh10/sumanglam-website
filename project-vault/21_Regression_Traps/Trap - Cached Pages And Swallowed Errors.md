# Trap - Cached Pages And Swallowed Errors

Public pages are cached for an hour (`revalidate` in `app/(site)/layout.tsx`, since 2026-12-26).

* **Read public data through `publicDb`** (`lib/public-db.ts`), never the plain `supabase` client. The plain client returns `data: null` on failure, which looks like "no rows", so an outage would cache an empty page or a 404 for everyone. `publicDb` throws, and Next.js keeps the last good copy.
* **Never put `force-dynamic` back** on a public page, and don't read `searchParams`, cookies or headers in one: each makes it render on every visit. `/inspiration` needs `?space=`, so it caches its data with `cachePublic` instead.
* **New `[slug]` routes need `generateStaticParams`** (returning `[]` is enough), or they are never cached.
* **Admin writes to public content use `handleContentWrite`** (`lib/public-cache.ts`), which refreshes the site at once. Scripts and SQL bypass it: allow up to an hour, save anything in the admin, or redeploy.
* **Lists that grow use `allRows`.** Supabase silently stops at 1,000 rows.
