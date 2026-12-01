"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FadeInImage } from "@/components/motion/fade-in-image";
import { resolveImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export type WallSet = {
  id: string;
  title: string;
  space: string;
  images: string[];
};

// Staggered 12-column pattern (the Kitchens "ideas" grid, extended to nine); repeats after that.
const tileLayout = [
  "lg:col-span-7 lg:[&_[data-shot]]:aspect-[7/5.6]",
  "lg:col-span-5 lg:[&_[data-shot]]:aspect-[1/1.05]",
  "lg:col-span-5 lg:[&_[data-shot]]:aspect-[1/1.05]",
  "lg:col-span-7 lg:[&_[data-shot]]:aspect-[7/5.6]",
  "lg:col-span-4 lg:[&_[data-shot]]:aspect-[4/5]",
  "lg:col-span-4 lg:[&_[data-shot]]:aspect-[4/5] lg:[&_[data-shot]]:mt-16",
  "lg:col-span-4 lg:[&_[data-shot]]:aspect-[4/5]",
  "lg:col-span-6",
  "lg:col-span-6",
];

const photos = (count: number) => `${count} photo${count === 1 ? "" : "s"}`;

/** Cover-only grid; a tile opens a full-screen viewer for that set. No detail pages. */
export function InspirationWall({ sets }: { sets: WallSet[] }) {
  const [open, setOpen] = useState<WallSet | null>(null);
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const step = useCallback(
    (delta: number) => {
      if (!open) return;
      setIndex((i) => (i + delta + open.images.length) % open.images.length);
    },
    [open],
  );

  const close = useCallback(() => {
    setOpen(null);
    openerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step, close]);

  return (
    <>
      <div className="grid gap-x-5 gap-y-9 md:grid-cols-2 lg:grid-cols-12">
        {sets.map((set, i) => (
          <button
            key={set.id}
            type="button"
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setIndex(0);
              setOpen(set);
            }}
            className={cn("group text-left", tileLayout[i % tileLayout.length])}
          >
            <div
              data-shot
              className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-card lg:rounded-[20px]"
            >
              <FadeInImage
                src={resolveImage(set.images[0], {
                  width: 1400,
                  enhance: "render",
                })}
                alt={set.title}
                fill
                sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
              />
              {set.images.length > 1 ? (
                <span className="absolute bottom-4 left-4 rounded-full bg-ivory/90 px-3 py-1.5 text-[13px] font-medium text-charcoal">
                  {photos(set.images.length)}
                </span>
              ) : null}
            </div>
            <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1.5 pt-5">
              <h3 className="text-[clamp(22px,2vw,30px)] font-semibold leading-[1.05] tracking-[-0.04em]">
                {set.title}
              </h3>
              <span
                aria-hidden
                className="col-start-2 row-span-2 row-start-1 grid size-11 place-items-center rounded-lg bg-accent text-lg text-background transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
              <span className="col-start-1 text-[15px] text-fg/55">{set.space}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Portalled: the page-transition template transforms its children, which would
          trap a fixed overlay inside the page box. */}
      {open
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={open.title}
              className="fixed inset-0 z-[70] grid grid-rows-[auto_1fr_auto] bg-[#15110d] font-tight text-ivory"
            >
              <div className="flex items-center justify-between gap-4 px-[22px] py-5 lg:px-10 lg:py-6">
                <div>
                  <p className="text-[15px] text-ivory/55">{open.space}</p>
                  <h2 className="text-[clamp(20px,2.2vw,32px)] font-semibold tracking-[-0.04em]">
                    {open.title}
                  </h2>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="grid size-12 shrink-0 place-items-center rounded-full border border-ivory/25 text-lg transition-colors hover:bg-ivory/10"
                >
                  ✕
                </button>
              </div>

              <div className="relative mx-[22px] overflow-hidden rounded-2xl lg:mx-10 lg:rounded-[20px]">
                <Image
                  key={open.images[index]}
                  src={resolveImage(open.images[index], {
                    width: 2400,
                    enhance: "render",
                  })}
                  alt={`${open.title}, photo ${index + 1} of ${open.images.length}`}
                  fill
                  sizes="100vw"
                  className="animate-fade-in object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-[22px] py-5 lg:px-10 lg:py-6">
                <div className="flex gap-2 overflow-x-auto">
                  {open.images.length > 1
                    ? open.images.map((image, i) => (
                        <button
                          key={image}
                          type="button"
                          onClick={() => setIndex(i)}
                          aria-label={`Photo ${i + 1}`}
                          aria-current={i === index}
                          className={cn(
                            "relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity",
                            i === index
                              ? "border-ivory opacity-100"
                              : "border-transparent opacity-50 hover:opacity-80",
                          )}
                        >
                          <Image
                            src={resolveImage(image, {
                              width: 200,
                              enhance: "render",
                            })}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </button>
                      ))
                    : null}
                </div>
                {open.images.length > 1 ? (
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="mr-1 text-[15px] tabular-nums text-ivory/55">
                      {index + 1} / {open.images.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous photo"
                      className="grid size-12 place-items-center rounded-full border border-ivory/25 text-lg transition-colors hover:bg-ivory/10"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next photo"
                      className="grid size-12 place-items-center rounded-full border border-ivory/25 text-lg transition-colors hover:bg-ivory/10"
                    >
                      →
                    </button>
                  </div>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
