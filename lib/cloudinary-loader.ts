/**
 * next/image loader: Cloudinary does the resizing and format work itself, so images
 * skip Vercel's optimizer (whose monthly quota ran out on 2026-12-02 and started
 * returning 402s for every image it hadn't cached yet).
 *
 * - Requested widths snap to a few buckets, capped at the width resolveImage asked
 *   for, so each image only ever creates a handful of Cloudinary derivations.
 * - Render URLs (e_gen_restore) are returned untouched: every new width would re-run
 *   the generative restore, and the pre-warmed size is the one that's ready.
 * - Local and other-host URLs are returned as-is.
 */
const BUCKETS = [480, 960, 1600, 2400];

export default function cloudinaryLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("https://res.cloudinary.com/") || src.includes("e_gen_restore")) {
    return src;
  }

  const marker = "/image/upload/";
  const start = src.indexOf(marker) + marker.length;
  const parts = src.slice(start).split("/");
  // The delivery component resolveImage writes always starts with f_auto.
  const index = parts.findIndex((part) => part.startsWith("f_auto"));
  if (index === -1) return src;

  const params = parts[index].split(",");
  const get = (key: string) => {
    const found = params.find((param) => param.startsWith(`${key}_`));
    return found ? Number(found.slice(key.length + 1)) : undefined;
  };
  const max = get("w");
  const height = get("h");
  let target = BUCKETS.find((bucket) => bucket >= width) ?? BUCKETS[BUCKETS.length - 1];
  if (max && target > max) target = max;

  const next = params.filter((param) => !param.startsWith("w_") && !param.startsWith("h_"));
  next.push(`w_${target}`);
  // Fixed-box crops keep their aspect ratio at the new width.
  if (height && max) next.push(`h_${Math.round((height * target) / max)}`);
  else if (height) next.push(`h_${height}`);
  parts[index] = next.join(",");

  return src.slice(0, start) + parts.join("/");
}
