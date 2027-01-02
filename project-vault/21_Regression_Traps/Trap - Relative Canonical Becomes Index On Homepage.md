---
layer: trap
status: active
updated: 2027-01-02
---

# Trap - Relative Canonical Becomes Index On Homepage

**Symptom:** Google Search Console mails "New reason preventing your pages from being indexed:
Alternative page with proper canonical tag". The live homepage's `<link rel="canonical">` reads
`https://sumanglam.co/index`, and `/index` also serves the homepage with a 200.

**Why:** the root layout sets `alternates: { canonical: "./" }`. Next.js resolves that relative
value against the route path, and for the root page the path is `/index`. Every other page
resolves correctly, so nothing looks wrong until Search Console reports it.

**Rule:** the homepage (`app/(site)/page.tsx`) sets `alternates: { canonical: "/" }` explicitly.
Keep it when editing the homepage metadata. Any new root-level page that relies on the layout's
relative canonical should be checked in view-source after deploy.

**Where it bit:** Search Console notice of 2026-12-27; fixed 2027-01-02.

## Linked Notes

* [[Regression Traps Index]]
