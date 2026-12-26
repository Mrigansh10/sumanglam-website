import { supabase } from "@/lib/supabase";

// Give up on a dead connection instead of leaving the visitor waiting.
const TIMEOUT_MS = 5000;

/**
 * Read-only Supabase access for public page data. Unlike the plain client, a
 * failed query throws instead of returning `data: null`.
 *
 * Public pages are cached (see app/(site)/layout.tsx). A swallowed error would
 * look like "no rows" and cache an empty page or a 404; a thrown one makes
 * Next.js keep serving the last good copy.
 */
export const publicDb = {
  from(table: string) {
    const select = (...args: Parameters<ReturnType<typeof supabase.from>["select"]>) => {
      const query = supabase.from(table).select(...args);
      query.throwOnError();
      query.abortSignal(AbortSignal.timeout(TIMEOUT_MS));
      return query;
    };
    return { select: select as ReturnType<typeof supabase.from>["select"] };
  },
};

const PAGE_SIZE = 1000;

/**
 * Reads every row of a query. Supabase returns at most 1,000 rows per request
 * and drops the rest silently, so any list that grows with the catalogue goes
 * through here. The query needs a stable order.
 */
export async function allRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: unknown }>,
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data } = await page(from, from + PAGE_SIZE - 1);
    const batch = (data ?? []) as T[];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) return all;
  }
}
