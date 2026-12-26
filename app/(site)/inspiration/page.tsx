import type { Metadata } from "next";
import Link from "next/link";
import { PageViewTracker } from "@/components/shared/page-view-tracker";
import { InspirationWall, type WallSet } from "@/components/inspiration/inspiration-wall";
import { listInspirations } from "@/server/inspirations";
import { cachePublic } from "@/lib/public-cache";
import { safeQuery } from "@/server/safe";
import { cn } from "@/lib/utils";

// The ?space= filter makes this page render per request, so its data is cached instead.
const getWallInspirations = cachePublic("inspiration-wall", () => listInspirations({ limit: 48 }));

export const metadata: Metadata = {
  title: "Kitchen & Wardrobe Design Inspiration",
  description:
    "Kitchens and walk-in wardrobes designed by Sumanglam in Jaipur. Open any space to see it from every angle.",
};

// Order the wall was approved in; anything newer follows in database order.
const WALL_ORDER = [
  "taupe-charcoal-evening-kitchen",
  "ivory-open-plan-kitchen",
  "bronze-glass-walk-in",
  "pearl-gold-classic-kitchen",
  "greige-floating-shelf-kitchen",
  "grey-walnut-island-kitchen",
  "ivory-jali-walk-in",
  "sage-green-classic-kitchen",
  "dove-grey-walnut-kitchen",
];

function rank(slug: string) {
  const index = WALL_ORDER.indexOf(slug);
  return index === -1 ? WALL_ORDER.length : index;
}

type SearchParams = Promise<{ space?: string }>;

export default async function InspirationPage({ searchParams }: { searchParams: SearchParams }) {
  const { space } = await searchParams;
  const { items } = await safeQuery(getWallInspirations, {
    items: [],
    pagination: { page: 1, limit: 48, total: 0, totalPages: 1 },
  });

  const all = items.filter((item) => item.primaryImage).sort((a, b) => rank(a.slug) - rank(b.slug));

  // Filters only for spaces that actually have inspirations.
  const spaces = [
    ...new Map(
      all.filter((item) => item.space).map((item) => [item.space!.slug, item.space!]),
    ).values(),
  ];
  const active = spaces.some((s) => s.slug === space) ? space : undefined;

  const sets: WallSet[] = all
    .filter((item) => !active || item.space?.slug === active)
    .map((item) => {
      const gallery = item.galleryImages?.length ? item.galleryImages : [];
      return {
        id: item.id,
        title: item.title,
        space: item.space?.title ?? "",
        // Cover first, then the other angles, never the same image twice.
        images: [...new Set([item.primaryImage!, ...gallery])],
      };
    });

  const pills = [
    { label: "All", href: "/inspiration", count: all.length, on: !active },
    ...spaces.map((s) => ({
      label: `${s.title}s`,
      href: `/inspiration?space=${s.slug}`,
      count: all.filter((item) => item.space?.slug === s.slug).length,
      on: active === s.slug,
    })),
  ];

  return (
    <div className="font-tight">
      <PageViewTracker event="inspiration_viewed" sourceType="listing" />

      <section className="mx-auto max-w-[1480px] px-[22px] pb-[140px] pt-[120px] lg:px-10 lg:pt-[136px]">
        <div className="mb-10 grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-16">
          <h1 className="animate-fade-up text-[clamp(60px,12vw,200px)] font-semibold leading-[0.84] tracking-[-0.035em]">
            Inspiration
          </h1>
          <p className="max-w-[380px] animate-fade-up text-[17px] leading-normal text-fg/60 [animation-delay:120ms] lg:pb-3.5">
            Kitchens and wardrobes we&apos;ve designed. Open one to see it from every angle.
          </p>
        </div>

        {spaces.length > 1 ? (
          <nav aria-label="Filter by space" className="mb-11 flex flex-wrap gap-2">
            {pills.map((pill) => (
              <Link
                key={pill.href}
                href={pill.href}
                scroll={false}
                aria-current={pill.on ? "page" : undefined}
                className={cn(
                  "rounded-full border px-[18px] py-2.5 text-[15px] font-medium transition-colors",
                  pill.on
                    ? "border-fg bg-fg text-background"
                    : "border-line text-fg/65 hover:border-fg hover:text-fg",
                )}
              >
                {pill.label}
                <span className="ml-1.5 text-[13px] opacity-55">{pill.count}</span>
              </Link>
            ))}
          </nav>
        ) : null}

        {sets.length > 0 ? (
          <InspirationWall sets={sets} />
        ) : (
          <p className="text-[17px] text-fg/60">
            New spaces are on the way.{" "}
            <Link href="/inspiration" className="underline underline-offset-4">
              See all inspiration
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
