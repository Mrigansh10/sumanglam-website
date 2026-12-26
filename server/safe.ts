/**
 * Page data fetching with one retry. In production a second failure throws, so
 * Next.js keeps serving the last good cached page; returning the fallback there
 * would cache an empty page or a 404 for everyone. In development the fallback
 * is used, so pages still render without a database connection.
 */
export async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query();
  } catch (error) {
    console.warn("[data] query failed, retrying:", error);
  }
  try {
    return await query();
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
    console.warn("[data] query failed again, serving fallback:", error);
    return fallback;
  }
}
