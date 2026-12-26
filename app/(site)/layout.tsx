import { SiteHeader } from "@/components/layout/site-header";
import { ClosingSection } from "@/components/home/closing-section";
import { FloatingWhatsApp } from "@/features/whatsapp/floating-whatsapp";
import { siteConfig } from "@/lib/site";
import { publicDb } from "@/lib/public-db";
import { cachePublic } from "@/lib/public-cache";
import { rows } from "@/lib/supabase";
import type { HeaderBrand } from "@/components/layout/site-header";

// LocalBusiness structured data — drives the "near me" / local-pack surface.
// The @id anchor lets the WebSite node below reference this as publisher.
const localBusinessJsonLd = {
  "@type": "HomeGoodsStore",
  "@id": `${siteConfig.url}/#business`,
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  telephone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "S-13, New Aatish Market, opp. Metro Pillar No. 48, Mansarovar",
    addressLocality: "Jaipur",
    addressRegion: "Rajasthan",
    postalCode: "302020",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 26.8792033,
    longitude: 75.7609957,
  },
  hasMap: siteConfig.contact.mapsUrl,
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "10:30",
    closes: "20:00",
  },
  knowsAbout: [
    "modular kitchens",
    "German kitchens",
    "luxury acrylic kitchens",
    "wardrobes",
    "kitchen hardware",
    "built-in appliances",
  ],
};

// WebSite node: tells Google the canonical site name for the "Sumanglam"
// brand query and search-result site-name display. sameAs (social profiles)
// should be added here once the accounts are confirmed.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    localBusinessJsonLd,
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      alternateName: ["Sumanglam Jaipur", "Sumanglam Kitchens"],
      publisher: { "@id": `${siteConfig.url}/#business` },
      inLanguage: "en",
    },
  ],
};

// Every public page is cached for an hour. Admin edits refresh the site at once
// (lib/public-cache.ts); changes made straight in the database can take an hour.
export const revalidate = 3600;

const getHeaderBrands = cachePublic("header-brands", async () => {
  const { data } = await publicDb
    .from("brands")
    .select("name, slug, logo, hero_image")
    .eq("status", "published")
    .order("brand_type", { ascending: true })
    .order("name", { ascending: true });
  return rows<HeaderBrand>(data);
});

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const brands = await getHeaderBrands();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <SiteHeader brands={brands} />
      <main className="flex-1">{children}</main>
      <ClosingSection />
      <FloatingWhatsApp />
    </>
  );
}
