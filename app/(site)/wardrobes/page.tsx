import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeInImage } from "@/components/motion/fade-in-image";
import { PageViewTracker } from "@/components/shared/page-view-tracker";
import { ArrowButton } from "@/components/home/arrow-button";
import { HardwareProductCard } from "@/components/hardware/product-card";
import { InspirationWall, type WallSet } from "@/components/inspiration/inspiration-wall";
import { getHardwareBySlugs, type HardwareProduct } from "@/server/hardware";
import { listInspirations } from "@/server/inspirations";
import { safeQuery } from "@/server/safe";
import { displayName } from "@/lib/hardware";
import { resolveImage } from "@/lib/images";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wardrobes & Walk-in Closets in Jaipur",
  description:
    "Made-to-measure wardrobes by Mrida in Jaipur: planned around what you own, with hinged, sliding or folding doors and Hettich fittings inside.",
};

// Header and pinned renders. Neither may appear again on the page, so the walk-in
// covers below are chosen around them.
const HEADER_IMAGE = "sumanglam/inspirations/ivory-jali-walk-in-1";
const PINNED_IMAGE = "sumanglam/inspirations/bronze-glass-walk-in-2";
const WALK_IN_COVERS: Record<string, string> = {
  "ivory-jali-walk-in": "sumanglam/inspirations/ivory-jali-walk-in-4",
  "bronze-glass-walk-in": "sumanglam/inspirations/bronze-glass-walk-in-1",
};
/** Stitched composite with visible seams; kept out of this page's viewer. */
const SKIP_IMAGES = new Set(["sumanglam/inspirations/bronze-glass-walk-in-3"]);

const zones = [
  {
    title: "Hanging",
    line: "Long and short hanging, at heights you can reach.",
    products: ["hettich-garment-lift", "hettich-trouser-pull-out"],
  },
  {
    title: "Shoes",
    line: "Out of sight, and easy to see when the rack pulls out.",
    products: ["hettich-pull-out-shoe-rack", "hettich-wardrobe-storage-boxes"],
  },
  {
    title: "Folded & small things",
    line: "Ties, belts, watches and folded clothes, each in their own place.",
    products: ["hettich-tie-and-belt-pull-out", "hettich-cargo-laundry-basket"],
  },
  {
    title: "Extras",
    line: "A mirror, an ironing board, a lock. The small things that make it yours.",
    products: ["hettich-revolving-mirror", "hettich-built-in-ironing-board"],
  },
];

const doors = [
  {
    title: "Hinged",
    line: "Doors that open fully, so you see everything at once. They need room in front to swing.",
    systems: "Soft-close hinges · Sensys, Onsys, Veosys",
    product: "hettich-sensys-hinge",
    href: "/hardware/hinges",
  },
  {
    title: "Sliding",
    line: "Doors that glide past each other. Nothing swings, so they suit tighter rooms.",
    systems: "Hettich TopLine, SlideLine · Godrej Hikido · Dorset I Flow",
    product: "hettich-topline-l-sliding-system",
    href: "/hardware/sliding-systems",
  },
  {
    title: "Folding",
    line: "Doors that fold back to the side, opening the full width without the swing.",
    systems: "Hettich WingLine L · Grant folding",
    product: "hettich-wingline-l-folding-door-system",
    href: "/hardware/sliding-systems",
  },
];

const steps = [
  {
    title: "Measure",
    line: "We measure the room: walls, ceiling height, and where the doors, windows and switches are.",
  },
  {
    title: "Plan the inside",
    line: "We go through what you own and plan the hanging, drawers, shelves and fittings around it.",
  },
  {
    title: "Choose the doors",
    line: "Hinged, sliding or folding, then the fronts, handles and lighting.",
  },
  {
    title: "Made and fitted",
    line: "Mrida makes it to the plan, and our team installs it in your home.",
  },
];

const h2 = "text-[clamp(36px,5.6vw,88px)] font-medium leading-[0.98] tracking-[-0.04em]";

function card(product: HardwareProduct) {
  return {
    slug: product.slug,
    name: displayName(product.name, product.brand?.name),
    brand: product.brand?.name ?? "",
    image: resolveImage(product.primaryImage, { width: 700 }),
  };
}

export default async function WardrobesPage() {
  const slugs = [...zones.flatMap((zone) => zone.products), ...doors.map((door) => door.product)];
  const [products, { items }] = await Promise.all([
    safeQuery(() => getHardwareBySlugs(slugs), []),
    safeQuery(() => listInspirations({ space: "wardrobe", limit: 12 }), {
      items: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
    }),
  ]);
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  const walkIns: WallSet[] = items
    .filter((item) => item.primaryImage)
    .map((item) => {
      const cover = WALK_IN_COVERS[item.slug] ?? item.primaryImage!;
      const images = [cover, item.primaryImage!, ...(item.galleryImages ?? [])].filter(
        (image) => !SKIP_IMAGES.has(image),
      );
      return {
        id: item.id,
        title: item.title,
        space: item.space?.title ?? "Wardrobe",
        images: [...new Set(images)],
      };
    });

  return (
    <div className="font-tight">
      <PageViewTracker event="inspiration_viewed" sourceType="wardrobes" />

      {/* Header: the word and the pitch on the left, a tall walk-in on the right */}
      <section className="mx-auto grid max-w-[1480px] gap-7 px-[22px] pt-[120px] lg:min-h-[calc(100svh-24px)] lg:grid-cols-2 lg:gap-5 lg:px-10 lg:pt-[112px]">
        <div className="flex flex-col justify-between gap-10 lg:py-2">
          <h1 className="animate-fade-up text-[clamp(60px,10vw,180px)] font-semibold leading-[0.84] tracking-[-0.035em]">
            Ward&shy;robes
          </h1>
          <div className="grid animate-fade-up justify-items-start gap-[22px] [animation-delay:120ms]">
            <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
              Made to measure by Mrida, and built from the inside out: what you own decides the
              shelves, the drawers and the doors.
            </p>
            <ArrowButton href="/book-consultation" size="lg">
              Book a wardrobe consultation
            </ArrowButton>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card lg:aspect-auto lg:min-h-[560px] lg:rounded-[20px]">
          <Image
            src={resolveImage(HEADER_IMAGE, { width: 1600, enhance: "render" })}
            alt="Walk-in wardrobe with jali-patterned glass doors and a marble dresser"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Built from the inside out: one render stays put while the zones scroll past */}
      <section
        aria-labelledby="inside-heading"
        className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10"
      >
        <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <h2 id="inside-heading" className={h2}>
            Built from the inside out.
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
            We start with what goes in. Each part of the wardrobe gets the fitting that suits it.
          </p>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-[90px] lg:self-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card lg:rounded-[20px]">
              <FadeInImage
                src={resolveImage(PINNED_IMAGE, { width: 1400, enhance: "render" })}
                alt="Bronze-framed glass wardrobe with lit shelves, hanging and shoe storage"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div>
            {zones.map((zone, index) => {
              const zoneProducts = zone.products.flatMap((slug) => bySlug.get(slug) ?? []);
              return (
                <div
                  key={zone.title}
                  className="border-t border-line py-11 first:border-t-0 first:pt-0"
                >
                  <p className="text-[15px] font-medium text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mb-2.5 mt-1.5 text-[clamp(30px,3vw,48px)] font-semibold leading-none tracking-[-0.045em]">
                    {zone.title}
                  </h3>
                  <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">{zone.line}</p>
                  {zoneProducts.length > 0 ? (
                    <div className="mt-6 grid grid-cols-2 gap-3.5">
                      {zoneProducts.map((product) => (
                        <HardwareProductCard
                          key={product.slug}
                          product={card(product)}
                          sizes="(min-width: 1024px) 22vw, 45vw"
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <Link
              href="/hardware/wardrobe-accessories"
              className="inline-flex items-center gap-2.5 border-b border-current pb-[3px] font-medium"
            >
              All wardrobe fittings →
            </Link>
          </div>
        </div>
      </section>

      {/* Then the doors: the dark break. Fixed charcoal/ivory in both modes. */}
      <section
        aria-labelledby="doors-heading"
        className="mt-[140px] bg-charcoal pb-16 pt-24 text-ivory lg:pt-32"
      >
        <div className="mx-auto max-w-[1480px] px-[22px] lg:px-10">
          <div className="mb-14 grid gap-[22px] lg:grid-cols-2 lg:items-end">
            <h2 id="doors-heading" className={h2}>
              Then the doors.
            </h2>
            <p className="max-w-[46ch] text-[17px] leading-normal text-ivory/65">
              Hinged, sliding or folding: it decides how much room the wardrobe needs in front of
              it.
            </p>
          </div>
          <div className="border-t border-ivory/15">
            {doors.map((door) => {
              const product = bySlug.get(door.product);
              return (
                <Link
                  key={door.title}
                  href={door.href}
                  className="group grid items-center gap-5 border-b border-ivory/15 py-9 lg:grid-cols-[1.2fr_1fr_220px] lg:gap-12"
                >
                  <h3 className="text-[clamp(48px,7vw,112px)] font-semibold leading-[0.9] tracking-[-0.045em] transition-colors group-hover:text-accent-soft">
                    {door.title}.
                  </h3>
                  <div>
                    <p className="max-w-[46ch] text-[17px] leading-normal text-ivory/65">
                      {door.line}
                    </p>
                    <p className="mt-3 text-sm text-ivory/50">{door.systems}</p>
                  </div>
                  {product ? (
                    <div className="relative aspect-[4/3] max-w-[320px] overflow-hidden rounded-2xl bg-[#efeae2] lg:max-w-none lg:rounded-[20px]">
                      <div className="absolute inset-x-[14%] inset-y-[11%]">
                        <FadeInImage
                          src={resolveImage(product.primaryImage, { width: 600 })}
                          alt={product.name}
                          fill
                          sizes="220px"
                          className="object-contain transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.045]"
                        />
                      </div>
                    </div>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Walk-ins: the same covers-and-viewer as the Inspiration page */}
      {walkIns.length > 0 ? (
        <section
          aria-labelledby="walkins-heading"
          className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10"
        >
          <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
            <h2 id="walkins-heading" className={h2}>
              Walk-ins we&apos;ve designed.
            </h2>
            <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
              When there&apos;s a room to spare, the wardrobe becomes the room. Open one to see it
              from every angle.
            </p>
          </div>
          <InspirationWall sets={walkIns} />
        </section>
      ) : null}

      {/* How it gets made */}
      <section
        aria-labelledby="steps-heading"
        className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10"
      >
        <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <h2 id="steps-heading" className={h2}>
            How a wardrobe gets made.
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
            One conversation to start. Mrida plans it, makes it and fits it.
          </p>
        </div>
        <ol className="grid border-t border-line lg:grid-cols-4 lg:gap-5 lg:border-t-0">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="border-b border-line py-7 lg:border-b-0 lg:border-t-2 lg:border-t-fg lg:pb-0 lg:pt-6"
            >
              <span className="text-[15px] font-medium text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-2.5 mt-2 text-[clamp(26px,2.4vw,36px)] font-semibold leading-none tracking-[-0.045em]">
                {step.title}
              </h3>
              <p className="max-w-[34ch] text-base leading-normal text-fg/60">{step.line}</p>
            </li>
          ))}
        </ol>
        <div className="mt-11">
          <ArrowButton href="/book-consultation" size="lg">
            Book a wardrobe consultation
          </ArrowButton>
        </div>
      </section>
    </div>
  );
}
