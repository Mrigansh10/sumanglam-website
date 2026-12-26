import type { MetadataRoute } from "next";
import { allRows, publicDb } from "@/lib/public-db";
import { siteConfig } from "@/lib/site";
import { getHardwareCategories } from "@/server/hardware";

export const revalidate = 3600;

async function fetchSlugs(table: string) {
  const data = await allRows<{ slug: string; updated_at: string }>((from, to) =>
    publicDb
      .from(table)
      .select("slug, updated_at")
      .eq("status", "published")
      .order("slug")
      .range(from, to),
  );
  return data.map((r) => ({ slug: r.slug, updatedAt: new Date(r.updated_at) }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");

  // NOTE: /showroom is intentionally absent (offline until photography).
  // Hardware category and product pages are listed below, published only. Inspiration DETAIL urls are
  // absent because the pages were removed in the visual-only restyle — they 308
  // to /inspiration via next.config redirects.
  const staticRoutes = [
    "",
    "/inspiration",
    "/kitchens",
    "/nolte",
    "/mrida",
    "/appliances",
    "/wardrobes",
    "/hardware",
    "/brands",
    "/architects-designers",
    "/about",
    "/contact",
    "/book-consultation",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const [collections, brands, products, categories] = await Promise.all([
    fetchSlugs("collections"),
    fetchSlugs("brands"),
    fetchSlugs("products"),
    getHardwareCategories(),
  ]);

  return [
    ...staticRoutes,
    ...categories.map((category) => ({
      url: `${base}/hardware/${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...products.map((item) => ({
      url: `${base}/products/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...collections.map((item) => ({
      url: `${base}/collections/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...brands
      .filter((item) => item.slug !== "nolte" && item.slug !== "mrida")
      .map((item) => ({
        url: `${base}/brands/${item.slug}`,
        lastModified: item.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
  ];
}
