import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeInImage } from "@/components/motion/fade-in-image";
import { ArrowButton } from "@/components/home/arrow-button";
import { getBrands } from "@/server/brands";
import { safeQuery } from "@/server/safe";
import { resolveImage } from "@/lib/images";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sumanglam is a showroom in Mansarovar, Jaipur for kitchens, wardrobes, hardware and appliances, all under one roof.",
};

// The founders' own words, one paragraph per entry. Never write this section for
// them: until it's filled the section is hidden on the live site and only shows
// as a marked gap in development.
const story: string[] = [
  "Since 2004, Sumanglam has been making homes in Jaipur, built on one thing: trust.",
  "We've grown the way good businesses do, one happy customer at a time. Our clients are our best marketers. They come back for their next home, and they bring the people they know. That only happens when the work is right: quality you can see, luxury you can feel, and honest value, so every rupee you spend goes into something that lasts.",
];

// A Mrida render for now. Swap for a photo of the new Indian kitchen display once
// it's built; the page shouldn't lead with a Nolte kitchen.
const HEADER_IMAGE = "sumanglam/inspirations/taupe-charcoal-evening-kitchen-1";

const roof = [
  {
    title: "Kitchens",
    line: "German kitchens by Nolte, and kitchens made to measure by Mrida.",
    href: "/kitchens",
    image: resolveImage("sumanglam/inspirations/sage-green-classic-kitchen-1", {
      width: 1000,
      enhance: "render",
    }),
    alt: "A sage green kitchen designed by Mrida",
  },
  {
    title: "Wardrobes",
    line: "Made to measure by Mrida, built from the inside out.",
    href: "/wardrobes",
    image: resolveImage("sumanglam/inspirations/bronze-glass-walk-in-1", {
      width: 1000,
      enhance: "render",
    }),
    alt: "Walk-in wardrobe with bronze-framed glass doors",
  },
  {
    title: "Hardware",
    line: "Locks, handles, hinges and fittings from Yale, Hettich, Dorset, Godrej and more.",
    href: "/hardware",
    image: resolveImage("sumanglam/home/hardware-card-handle", { width: 1000 }),
    alt: "A brass cabinet handle",
  },
  {
    title: "Appliances",
    line: "Built-in appliances from Bosch, Siemens, Liebherr, Häfele and Blaupunkt.",
    href: "/appliances",
    image: resolveImage("sumanglam/appliances/showroom-ovens", { width: 1000 }),
    alt: "Built-in ovens in the Sumanglam showroom",
  },
];

const ways = [
  {
    title: "Ideas before products",
    line: "We start with how you live and what the room needs, then show you the products that fit.",
  },
  {
    title: "Try it before you choose",
    line: "Our kitchens are fitted inside, and some of the appliances on the floor are connected and working.",
  },
  {
    title: "Made to measure",
    line: "Mrida kitchens and wardrobes are planned to your walls, your ceiling and what you own.",
  },
  {
    title: "Installed by our team",
    line: "We install what we sell. For appliances, an expert from the brand is on site to guide it.",
  },
];

// Logo wall order; any other published brand follows.
const BRAND_ORDER = [
  "nolte",
  "mrida",
  "bosch",
  "siemens",
  "liebherr",
  "hafele",
  "blaupunkt",
  "hettich",
  "blum",
  "yale",
  "godrej",
  "dorset",
  "spitze",
  "everyday",
  "brass-barony",
];

function brandHref(slug: string) {
  return slug === "nolte" || slug === "mrida" ? `/${slug}` : `/brands/${slug}`;
}

const h2 = "text-[clamp(36px,5.6vw,88px)] font-medium leading-[0.98] tracking-[-0.04em]";

export default async function AboutPage() {
  const { solutionBrands, productBrands } = await safeQuery(() => getBrands(), {
    solutionBrands: [],
    productBrands: [],
  });
  const rank = (slug: string) => {
    const index = BRAND_ORDER.indexOf(slug);
    return index === -1 ? BRAND_ORDER.length : index;
  };
  const brands = [...solutionBrands, ...productBrands].sort((a, b) => rank(a.slug) - rank(b.slug));
  const { contact } = siteConfig;
  const showStoryGap = story.length === 0 && process.env.NODE_ENV === "development";

  return (
    <div className="font-tight">
      {/* Header: the name, one line, and a wide photo of the showroom floor */}
      <section className="mx-auto max-w-[1480px] px-[22px] pt-[120px] lg:px-10 lg:pt-[136px]">
        <div className="mb-9 grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-16">
          <h1 className="animate-fade-up text-[clamp(60px,12vw,200px)] font-semibold leading-[0.84] tracking-[-0.035em]">
            Sumanglam
          </h1>
          <p className="max-w-[380px] animate-fade-up text-[17px] leading-normal text-fg/60 [animation-delay:120ms] lg:pb-3.5">
            Kitchens, wardrobes, hardware and appliances, under one roof in Mansarovar, Jaipur.
          </p>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card sm:aspect-[16/8.2] lg:rounded-[20px]">
          <Image
            src={resolveImage(HEADER_IMAGE, {
              width: 2400,
              enhance: "render",
            })}
            alt="A taupe and charcoal kitchen designed by Mrida"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* The story, in the founders' words */}
      {story.length > 0 ? (
        <section className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10">
          <div className="grid max-w-[1100px] gap-6">
            {story.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? "text-[clamp(26px,2.8vw,42px)] font-medium leading-[1.15] tracking-[-0.03em]"
                    : "max-w-[60ch] text-[17px] leading-normal text-fg/60"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      ) : showStoryGap ? (
        <section className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10">
          <div className="max-w-[1100px] rounded-[20px] border-2 border-dashed border-accent/50 p-9">
            <p className="mb-2.5 text-sm font-semibold tracking-[0.02em] text-accent">
              STORY GOES HERE (dev only, hidden on the live site)
            </p>
            <p className="text-[clamp(24px,2.4vw,36px)] font-medium leading-[1.2] tracking-[-0.03em] text-fg/45">
              When Sumanglam started, who runs it, and why, in the founders&apos; own words.
            </p>
          </div>
        </section>
      ) : null}

      {/* Under one roof: the four things the showroom sells */}
      <section
        aria-labelledby="roof-heading"
        className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10"
      >
        <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <h2 id="roof-heading" className={h2}>
            Under one roof.
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
            The things a home is made of, chosen in one place instead of four.
          </p>
        </div>
        <div className="grid gap-x-5 gap-y-9 md:grid-cols-2 xl:grid-cols-4">
          {roof.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group xl:even:[&>div:first-child]:mt-16"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card lg:rounded-[20px]">
                <FadeInImage
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1.5 pt-5">
                <h3 className="text-[clamp(26px,2.4vw,36px)] font-semibold leading-none tracking-[-0.045em]">
                  {item.title}
                </h3>
                <span
                  aria-hidden
                  className="col-start-2 row-span-2 row-start-1 grid size-11 place-items-center rounded-lg bg-accent text-lg text-background transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
                <p className="col-start-1 text-[15px] leading-[1.45] text-fg/60">{item.line}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How we work: the dark break. Fixed charcoal/ivory in both modes. */}
      <section
        aria-labelledby="ways-heading"
        className="mt-[140px] bg-charcoal pb-[90px] pt-24 text-ivory lg:pt-[110px]"
      >
        <div className="mx-auto max-w-[1480px] px-[22px] lg:px-10">
          <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
            <h2 id="ways-heading" className={h2}>
              How we work.
            </h2>
            <p className="max-w-[46ch] text-[17px] leading-normal text-ivory/65">
              What you can expect from us, from the first visit to the day it&apos;s installed.
            </p>
          </div>
          <ol className="grid border-t border-ivory/15 lg:grid-cols-2 lg:gap-x-16">
            {ways.map((way, index) => (
              <li
                key={way.title}
                className="grid grid-cols-[56px_1fr] gap-x-3 border-b border-ivory/15 py-[34px]"
              >
                <span className="pt-2 text-[15px] font-medium text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[clamp(26px,2.6vw,40px)] font-semibold leading-[1.05] tracking-[-0.045em]">
                  {way.title}
                </h3>
                <p className="col-start-2 mt-2.5 max-w-[44ch] text-base leading-normal text-ivory/65">
                  {way.line}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The brands we carry */}
      {brands.length > 0 ? (
        <section
          aria-labelledby="brands-heading"
          className="mx-auto max-w-[1480px] px-[22px] pt-[140px] lg:px-10"
        >
          <div className="mb-11 grid gap-[22px] lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
            <h2 id="brands-heading" className={h2}>
              The brands we carry.
            </h2>
            <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
              Each one has its own page with what we stock.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
            {brands.map((brand) => {
              const hasLogo = brand.logo && !brand.logo.startsWith("/images/placeholders");
              return (
                <Link
                  key={brand.slug}
                  href={brandHref(brand.slug)}
                  className="grid aspect-[3/2] place-items-center rounded-[14px] border border-line bg-white px-[16%] py-[18%] transition-colors hover:border-fg/40"
                >
                  {hasLogo ? (
                    <span className="relative size-full">
                      <Image
                        src={resolveImage(brand.logo, { width: 400 })}
                        alt={brand.name}
                        fill
                        sizes="160px"
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    <span className="text-[15px] font-semibold tracking-[-0.02em] text-charcoal">
                      {brand.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Come and see it */}
      <section
        aria-labelledby="visit-heading"
        className="mx-auto grid max-w-[1480px] items-center gap-8 px-[22px] pb-[140px] pt-[140px] lg:grid-cols-2 lg:gap-[72px] lg:px-10"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card lg:rounded-[20px]">
          <FadeInImage
            src={resolveImage("sumanglam/home/showroom-front", { width: 1600 })}
            alt="The Sumanglam showroom building in New Aatish Market, Mansarovar"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="grid justify-items-start gap-6">
          <h2 id="visit-heading" className={h2}>
            Come and see it.
          </h2>
          <p className="max-w-[46ch] text-[17px] leading-normal text-fg/60">
            Bring your room measurements, or just your ideas.
          </p>
          <dl className="w-full border-t border-line text-base">
            {[
              ["Address", contact.address],
              ["Open", `${contact.hours} · ${contact.hoursClosed}`],
              ["Call", contact.phone],
              ["WhatsApp", contact.phoneSecondary],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[110px_1fr] gap-4 border-b border-line py-4"
              >
                <dt className="text-fg/50">{label}</dt>
                <dd>
                  {label === "Call" ? (
                    <a href={`tel:${value.replace(/\s/g, "")}`} className="hover:text-accent">
                      {value}
                    </a>
                  ) : label === "WhatsApp" ? (
                    <a
                      href={`https://wa.me/${contact.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-accent"
                    >
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <ArrowButton href="/book-consultation" size="lg">
              Book a consultation
            </ArrowButton>
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 border-b border-current pb-1 text-[15px] font-medium after:transition-transform after:duration-300 after:content-['→'] hover:after:translate-x-1"
            >
              Get directions
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
