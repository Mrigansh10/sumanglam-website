import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { handleRoute } from "@/lib/api/response";

const PUBLIC_CONTENT_TAG = "public-content";

/** Caches a public read for an hour, or until refreshPublicSite() runs. */
export function cachePublic<Args extends unknown[], T>(key: string, query: (...args: Args) => Promise<T>) {
  return unstable_cache(query, [key], { revalidate: 3600, tags: [PUBLIC_CONTENT_TAG] });
}

/** Drops every cached public page so an admin change shows on the next visit. */
export function refreshPublicSite() {
  revalidateTag(PUBLIC_CONTENT_TAG);
  revalidatePath("/", "layout");
}

/** handleRoute for admin writes to public content: refreshes the site on success. */
export async function handleContentWrite(handler: () => Promise<Response>): Promise<Response> {
  const response = await handleRoute(handler);
  if (response.ok) refreshPublicSite();
  return response;
}
