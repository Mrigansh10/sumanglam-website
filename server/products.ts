import { publicDb } from "@/lib/public-db";
import { rows, camelizeRecord } from "@/lib/supabase";
import type { Inspiration, Product, ProductType, ProductSubcategory } from "@/lib/db-types";
import { VISIBLE_STATUSES } from "@/server/hardware";

type ProductCategoryRef = { id: string; name: string; slug: string };

export type TaxonomyCategory = ProductCategoryRef & {
  subcategories: ProductSubcategory[];
};

// Detail-page shape: full Product plus the spec map bridged from the
// `technical_specs_json` column (see getProductBySlug).
export type ProductDetail = Product & {
  technicalSpecs?: Record<string, string> | null;
  technicalSpecsJson?: Record<string, string> | null;
};

export type ProductListParams = {
  page?: number;
  limit?: number;
  brand?: string;
  type?: string;
  category?: string;
  subcategory?: string;
};

export async function listProducts(params: ProductListParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 12));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let brandId: string | null = null;
  if (params.brand) {
    const { data } = await publicDb
      .from("brands")
      .select("id")
      .eq("slug", params.brand)
      .limit(1);
    brandId = data?.[0]?.id ?? null;
  }

  let productTypeId: string | null = null;
  if (params.type) {
    const { data } = await publicDb
      .from("product_types")
      .select("id")
      .eq("slug", params.type)
      .limit(1);
    productTypeId = data?.[0]?.id ?? null;
  }

  let productIds: string[] | null = null;
  if (params.category) {
    const { data: catData } = await publicDb
      .from("product_categories")
      .select("id")
      .eq("slug", params.category)
      .limit(1);
    const catId = catData?.[0]?.id;
    if (catId) {
      const { data: mappings } = await publicDb
        .from("product_category_mappings")
        .select("product_id")
        .eq("category_id", catId);
      productIds = mappings?.map((m) => m.product_id) ?? [];
    }
  }

  let query = publicDb
    .from("products")
    .select("*, brand:brands(id, name, slug, logo), productType:product_types(id, name, slug)", {
      count: "exact",
    })
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true })
    .range(from, to);

  if (brandId) query = query.eq("brand_id", brandId);
  if (productTypeId) query = query.eq("product_type_id", productTypeId);
  if (params.subcategory) {
    const { data: subData } = await publicDb
      .from("product_subcategories")
      .select("id")
      .eq("slug", params.subcategory)
      .limit(1);
    const subId = subData?.[0]?.id;
    if (subId) query = query.eq("subcategory_id", subId);
  }
  if (productIds !== null) {
    if (productIds.length === 0) return { items: [], pagination: { page, limit, total: 0, totalPages: 1 } };
    query = query.in("id", productIds);
  }

  const { data, count } = await query;
  const total = count ?? 0;
  return {
    items: rows<Product>(data),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getProductBySlug(slug: string) {
  const { data: raw } = await publicDb
    .from("products")
    .select("*, brand:brands(*), productType:product_types(*), subcategory:product_subcategories(*)")
    .eq("slug", slug)
    .in("status", VISIBLE_STATUSES)
    .limit(1);

  if (!raw?.length) return null;
  const product = camelizeRecord<ProductDetail>(raw[0]);
  // Supabase column `technical_specs_json` camelizes to `technicalSpecsJson`,
  // but the UI (ported from Prisma) reads `technicalSpecs`. Bridge the names.
  if (product.technicalSpecs === undefined) product.technicalSpecs = product.technicalSpecsJson;

  const [catMappings, inspirLinks] = await Promise.all([
    publicDb
      .from("product_category_mappings")
      .select("category:product_categories(id, name, slug)")
      .eq("product_id", product.id as string),
    publicDb
      .from("inspiration_products")
      .select("inspiration:inspirations(*, space:spaces(id, title, slug))")
      .eq("product_id", product.id as string),
  ]);

  const categories = (catMappings.data ?? [])
    .map((m) => camelizeRecord<ProductCategoryRef>(m.category as unknown as Record<string, unknown>))
    .filter(Boolean);

  const inspirations = (inspirLinks.data ?? [])
    .map((m) => camelizeRecord<Inspiration>(m.inspiration as unknown as Record<string, unknown>))
    .filter(Boolean);

  const { data: relatedRaw } = await publicDb
    .from("products")
    .select("*, brand:brands(id, name, slug, logo)")
    .eq("brand_id", product.brandId as string)
    .eq("status", "published")
    .neq("id", product.id as string)
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true })
    .limit(4);

  return {
    product,
    brand: product.brand,
    categories,
    inspirations,
    relatedProducts: rows<Product>(relatedRaw),
  };
}

export async function getProductTaxonomy() {
  const { data: types } = await publicDb
    .from("product_types")
    .select("*")
    .order("name", { ascending: true });

  const { data: categories } = await publicDb
    .from("product_categories")
    .select("*")
    .order("name", { ascending: true });

  const { data: subcategories } = await publicDb
    .from("product_subcategories")
    .select("*")
    .order("name", { ascending: true });

  const subByCat = new Map<string, ProductSubcategory[]>();
  for (const s of rows<ProductSubcategory>(subcategories)) {
    const list = subByCat.get(s.categoryId) ?? [];
    list.push(s);
    subByCat.set(s.categoryId, list);
  }

  const catByType = new Map<string, TaxonomyCategory[]>();
  for (const c of rows<ProductCategoryRef & { productTypeId: string }>(categories)) {
    const list = catByType.get(c.productTypeId) ?? [];
    list.push({ ...c, subcategories: subByCat.get(c.id) ?? [] });
    catByType.set(c.productTypeId, list);
  }

  return rows<ProductType>(types).map((t) => ({
    ...t,
    categories: catByType.get(t.id) ?? [],
  }));
}
