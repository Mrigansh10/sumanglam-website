---
layer: history
status: index
updated: 2026-12-01
---

# Session Log

> A condensed index of the 16 build sessions. **The full narrative lives in `HANDOFF.md`** at
> the repo root — this note exists so the graph can trace *when* and *why* something was
> decided without duplicating 30 KB of prose.

## Timeline

| # | Date | What happened | Led to |
|---|---|---|---|
| 1 | 2026-06-10 | Documentation audit across all 16 source docs; vault created and synced. No code | This vault's `01_`–`18_` layer |
| 2 | 06-12 → 06-19 | Full build: Next.js scaffold, Supabase project + migrations, all public pages, admin dashboard, Cloudinary, reviews, 15 brands seeded. **Prisma wire protocol found blocked → switched to REST** | [[Decision - Supabase REST Over Prisma]], [[Trap - CSS Transition And Transform Same Render]] |
| 3 | 06-26 | Supabase unpaused; all admin API routes rewritten Prisma → REST; repo moved to `Mrigansh10`; `HANDOFF.md` created | [[Data Access Layer]] |
| 4 | 06-27/28 | Cloudinary auto-polish in `resolveImage()`; Spaces admin editor; hero width 1920→2560; first REST-shape crashes fixed | [[Image Delivery Pipeline]], [[Trap - REST Shape Dates And Enums]] |
| 5 | 06-28/29 | Mega-menu heroes, **category reorganisation**, upload fix, render pipeline | [[Decision - Kitchen First Navigation]] |
| 6 | 06-29 | Render pipeline committed; **homepage images moved into `site_settings`** | [[Admin Surface]] |
| 7 | 07-02 | Yale catalogue proof of concept (20 SKUs live); hardware heroes; **STRATEGIC PIVOT** | [[Decision - Release Focus Over Catalog Depth]] |
| 8 | 07-03/04 | **Full motion system** (6 commits); 44 renders placed into 9 inspirations; kitchen-first launch pass; 38 products → draft | [[Motion System]], [[Decision - Product Catalog Unpublished]], four motion traps |
| 9 | 07-04/05 | 4 brand heroes; **Nolte reference restyle → inspirations become visual-only** | [[Decision - Inspirations Are Visual Only]], [[Decision - Nolte As Aesthetic Reference]] |
| 10 | 07-05 | `/murphyscan` audit: timing-safe compare, login rate limit, 24h sessions, security headers, credentials rotated | [[Security Posture]] |
| 10b | 07-05 | **Full CSP**; `ignoreBuildErrors` removed (~132 TS errors fixed, 2 real enum bugs found); RLS groundwork | [[Trap - CSP Blocks New External Origins]] |
| 10c | 07-06 | **RLS lockdown executed** on all 19 tables; anon key verified inert | [[Decision - RLS Lockdown And Service Role]] |
| 11 | 07-06 | 🚀 **LAUNCH DAY.** Vercel + sumanglam.co. Showroom taken offline. **Consultation booking fixed — it had never worked** | [[Production Deployment]], [[Decision - Showroom Temporarily Offline]], [[Trap - No DB Defaults On Insert]], [[Trap - Joined Selects Must Fetch Rendered Fields]] |
| 12 | 07-07 | 5 more brand heroes (12/15); **on-site SEO complete**; favicon shipped; DNS triage (no defect) | [[SEO And Metadata]], [[Content And Asset State]] |
| 13 | 07-08/09 | `_prisma_migrations` RLS gap closed; raster favicon for Google; **admin credentials rotated**; GBP advice | [[Trap - Stale Supabase Advisor Emails]], [[Trap - Vercel Env Quotes And Redeploy]] |
| 14 | 07-23 | Admin **delete** for leads and consultations, with the unmount-cancels-submit fix | [[Trap - Unmounting A Server Action Form]] |
| 15 | 08-05 → 08-10 | Docs and tooling only: `PRODUCT.md` written, higgsfield skills, LinkedIn copy, Ideogram MCP added | [[Content And Asset State]] |
| 16 | 08-12 | Ideogram OAuth completed; **`reviews` and `leads` confirmed at 0 rows**; handoff committed | [[Data Access Layer]] |

## Commit Landmarks

| Commit | What |
|---|---|
| `e7ba294` | Kitchen-first launch pass. Attribution switches to **Mrigansh10** from here on |
| `62677e2` → `9490616` | The motion system (6 commits) |
| `0f95f57` | Inspirations become visual-only |
| `49dd6fd` | Showroom offline |
| `4e744a4` | `lib/ids.ts` — the insert fix that unbroke consultation booking |
| `8452004` / `69ec5a2` | Favicon (SVG, then the raster `.ico` Google needs) |
| `2554f0e` | **Current production commit.** No app code has changed since 2026-07-23 |

## Shape Of The Work

* **Sessions 1–9:** build and content.
* **Sessions 10–13:** harden, launch, stabilise.
* **Sessions 14–16:** small features, then docs and tooling only.

The pattern since launch is that **the codebase is done and the bottleneck is content**. See
[[Content And Asset State]].

## Linked Notes

* [[As Built Overview]]
* [[Spec Vs Built]]
* [[Regression Traps Index]]
* [[Implementation Decisions]]

## Source Trace

Condensed from `HANDOFF.md` Session Log (2026-08-12) and `git log`.

## Session 18 — 2026-09-04

**Commit:** `993da44` — first app-code change since `2554f0e` (2026-07-23).

Opened as V2 kickoff / complete design redo; two production problems surfaced first.

* **Fabricated reviews found live.** `data/google-reviews.json` had shipped with 10 invented
  testimonials and an invented "4.6 ★ · 156 reviews" aggregate, badged Google, live since
  launch. `lastScraped: null` proved the scraper never ran. Produced
  [[Trap - Seed Data Shipped As Real Content]]. **Still live — needs an interactive scrape.**
* **NAP corrected to match the Google Business Profile** — address, pincode `302019` →
  `302020`, and the JSON-LD geo longitude (the old value was the Maps viewport centre, ~250m
  off). Added the GBP office number; `phoneSecondary` had never been rendered anywhere.
* **Review scraper rewritten** — persistent sign-in profile, full-list capture, and it now
  refuses to write on a zero capture.
* **Design audit of production** — the homepage is five consecutive uniform card grids;
  mobile is 24,164px tall. Tokens are good. The ceiling is imagery, not layout.

* **Reviews fixed the same session** (`38c7bfb`) — real profile scraped, 4.6 ★ / 84 reviews,
  8 curated of 38 published verbatim. Surfaced two positioning facts: the genuine reviews read
  as a *hardware store*, and three 1-star reviews are public on Google.
* **V2 design redo opened (direction NOT locked).** Kitchens + Wardrobes carry the purpose,
  Hardware stays a main nav section. Ran the `impeccable` redesign flow: **only the colour
  palette survives** — Fraunces/Inter, `rounded-full`, and the frozen motion system are all
  released, and **Nolte is no longer the aesthetic bar** (they may build their own Jaipur
  site, so Mrida is the differentiator that stays ours). Thesis: *designed around YOUR home*.
  Two rolls: `2541ca42` → The Jali (re-rolled: too traditional-Indian for a modern modular
  product), `59f6e538` → The Sorted Drawer (a type case; each cell sized to what it holds —
  the jali's logic without the ornament). **Chosen in a text-only round and explicitly not
  locked**: every image-generation route is out of quota, and the user wants to see all
  options visualized first. No `DESIGN.md`, no direction contract, no build.

## Session 19 — 2026-09-05

**Docs and vault only.** No app code.

The session opened intending to render Round 2's four directions as sketches. **The user redirected:
slow down, and replace machine-generated concepts with real references picked by hand** — they
browse the internet and screenshot sites; the session built the structure that receives them.

* **New vault layer: `23_Inspiration_Library/`** (16 notes, no orphans, no unresolved links).
  [[Inspiration Library Index]] is the entry point; [[Capture Workflow]] defines the inbox
  (`web design inspirations/`) and the **"ingest"** verb; [[Sources To Browse]] is the curated
  hunting list; [[Tag Vocabulary]] is a **closed** five-facet tag set so one capture reaches every
  board it belongs to. Eleven boards: eight by page anatomy, plus [[Board - Visual Worlds]] (where
  the direction gets chosen), [[Board - Steal This]], [[Board - Avoid]]. Live core ```query blocks
  — no Dataview installed, and none needed. Notes are two-tier: light by default, deep on request.
* **`DESIGN.md` written at the repo root** — a **record of the design phase, not a design system**.
  Tokens, type scale and components are deliberately absent until a direction is locked and built.
  It flags, without repairing, that `PRODUCT.md` and `AGENTS.md` still carry V1 constraints V2 has
  released, and that [[Decision - Nolte As Aesthetic Reference]] is superseded and unmarked.
* **Ref 001 ingested** end to end to prove the pipeline. The inbox's only file was an off-brief
  Dribbble-style pet-app concept; filed honestly as `#verdict/avoid` rather than force-fitted.
* **Trap confirmed:** macOS screenshot filenames carry a **narrow no-break space (U+202F)** before
  AM/PM and break literal-path reads. Ingest renames every file to an ASCII-safe slug.
* **`.obsidian/graph.json` repaired** — Obsidian had wiped all seven colour groups and
  `hideUnresolved` in the working tree, contradicting the legend in [[00_Index]]. Restored from
  `HEAD`, extended with a magenta group for the new layer.

**Unchanged:** the direction is still **NOT locked**, Round 2 is still a text-only round, nothing
is built. Next step is the user's first real batch of screenshots, then "ingest".

## Session 28b — 2026-12-01

* **The Wardrobes page is redone in V2** (`36da462`), option B "Inside out": fittings zones with a pinned render, a doors band, the walk-in viewer and the four steps.
* **The K5 storage wall is not a wardrobe** (user). Open items: swap the homepage wardrobe photo off it, drop the stitched `bronze-glass-walk-in-3` from its set, and get a real wardrobe photo.

## Session 28 — 2026-12-01

* **The Inspiration page is redone in V2** (`d4461cb`). "Wall + viewer" was chosen from three prototypes: a covers-only staggered grid, and a full-screen set viewer portalled to `body`. Collections were removed from the page.
* **Next:** redo the rest of the pages, one at a time, prototyped first.

## Session 27 — 2026-11-19 → 11-30

* **Dorset (185), Godrej (154) and Hettich (72) are live**, so with Yale the site has 574 hardware products. The rule is one product per design, with sizes and finishes as text and no spares.
* The pipeline moved to `scripts/hardware-catalogue/` and handles several brands.
* **Installed-photo cards** (`/scenes/` images render full-bleed) cover essential Hettich systems that have no studio shot. See [[Decision - Hardware Catalogue Ask For Price]].
* **Next:** user's call. Still pending: missing Hettich photos, the Tally stock link, more brands.

## Session 26c — 2026-11-18

* **The full Yale range is live**: 163 products in 10 hardware categories, from the 2026 price list, with official or price-list photos as baked cut-outs and no prices.
* **Next:** a Tally stock link, either Excel export matching or a sync agent; the user will come back to it. Other brands' catalogues to follow.

## Session 26b — 2026-11-18

* **The hardware catalogue went live**: `/hardware`, category pages and V2 product pages, with 20 Yale smart locks. See [[Decision - Hardware Catalogue Ask For Price]].
* Images are official Yale photos turned into baked cut-outs; the 18 placeholder products were archived.
* **Next:** the other 20 Yale categories from the price list PDF.

## Session 30 — 2026-12-26

* Security update, hourly page caching with instant admin refresh, functions in Sydney, enquiry
  emails (off until the Resend key is set), and the homepage wardrobe image. See
  [[Trap - Cached Pages And Swallowed Errors]].

## Session 26 — 2026-11-18

* **The Appliances page went live** at `/appliances`, shipped as is from the prototype. Own showroom
  photos plus credited Bosch/Siemens website images; see [[Decision - Brand Images On Appliances]].
* Menu "Built-in Appliances" and the Kitchens appliance section now link to it.
* **Open:** more Häfele images, Siemens fridge question, soft header image.

## Session 25 — 2026-11-05

* **Native scroll went live.** Lenis was removed because the user felt the scroll was heavy. See
  [[Decision - Native Scroll Over Lenis]].
* **Low FPS on the user's laptop looks like the machine, not the site.** A scripted scroll held
  about 60fps with and without Lenis, on a 60Hz, 8GB M1 Air that was nearly out of memory.

## Session 29 — 2026-12-02 → 12-04
- Live images were missing because Vercel's image-optimization quota ran out (402s). Fixed with `lib/cloudinary-loader.ts` (custom next/image loader; Cloudinary resizes, widths snap to 480/960/1600/2400, render URLs untouched).
- About page V2 live (`7e2bb3d`): Story first, "Since 2004 … built on one thing: trust." Mrida renders lead; no Nolte kitchen as the face. Header to be swapped for the new Indian kitchen display (~Jan 2027).
