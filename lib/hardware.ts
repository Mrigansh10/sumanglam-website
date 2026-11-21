/** One-line intros for hardware category tiles and pages. Add one per new category. */
export const CATEGORY_COPY: Record<string, string> = {
  "digital-locks": "Smart locks that open with a fingerprint, PIN, card, app or your face.",
  "wardrobe-locks": "Fingerprint, PIN and key locks for wardrobes, drawers and cabinets.",
  "smart-home": "Video doorbells, cameras, video door phones and add-ons for smart locks.",
  safes: "Home, office and laptop safes that open with a fingerprint, PIN, key or app.",
  handles: "Lever and pull handles on a rose or plate, in brass, stainless steel and PVD finishes.",
  "door-controls": "Door closers, floor springs and panic bars, sized to the door's width and weight.",
  "locks-and-security": "Mortise and rim locks, cylinders, locksets and padlocks for every kind of door.",
  hinges: "Ball-bearing door hinges and soft-close cabinet hinges.",
  "furniture-fittings": "Drawer slides, drawer systems, lift-ups and bed fittings that make furniture move smoothly.",
  "sliding-systems": "Soft-close sliding systems for wardrobe doors.",
  "wardrobe-accessories": "Pull-out shoe and trouser racks, garment lifts and storage that make a wardrobe work harder.",
  "kitchen-accessories": "Corner units, pantry pull-outs, bottle pull-outs and drawer inserts for the kitchen.",
  "architectural-hardware": "Glass door fittings, tower bolts, door stoppers and the small fittings that finish a door.",
};

/**
 * Products with no clean studio shot (some sliding and corner systems are only
 * photographed installed) are stored under ".../scenes/" and shown full-bleed
 * instead of as a centred cut-out.
 */
export function isInstalledPhoto(src?: string | null) {
  return Boolean(src && src.includes("/scenes/"));
}

/** "Digital Locks" → "Digital locks", to match the site's sentence-case headings. */
export function sentenceCase(name: string) {
  return name.charAt(0) + name.slice(1).toLowerCase();
}

/** Drops a leading brand name ("Yale Luna Pro" → "Luna Pro"); the brand shows above it. */
export function displayName(name: string, brand?: string | null) {
  if (!brand) return name;
  const prefix = `${brand} `;
  return name.toLowerCase().startsWith(prefix.toLowerCase()) ? name.slice(prefix.length) : name;
}
