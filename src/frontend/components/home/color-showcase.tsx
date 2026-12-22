"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/config";
import type { ProductSummary } from "@/backend/services/catalog";

/** "Lace Pointed Mule — Noir" -> ["Lace Pointed Mule", "Noir"] */
const splitName = (p: ProductSummary) => {
  const [base, variant] = p.name.split(" — ");
  return [base, variant ?? p.colours[0] ?? p.name] as const;
};

// swatch fill per colour name; unknown colours fall back to warm sand
const swatches: Record<string, string> = {
  ivory: "#ede9e2",
  cream: "#ede9e2",
  white: "#ffffff",
  noir: "#161213",
  black: "#161213",
  champagne: "#e9d6c7",
  gold: "#c9a96e",
  tan: "#b98a5e",
  brown: "#6b4a35",
  crimson: "#6e1f2a",
  burgundy: "#6e1f2a",
  maroon: "#6e1f2a",
  red: "#8f2433",
  pink: "#d8a8ac",
  rose: "#d8a8ac",
};
const swatchOf = (p: ProductSummary) => swatches[(p.colours[0] ?? splitName(p)[1]).toLowerCase()] ?? "#e9d6c7";

/** The style with the most colourways (products sharing a base name); falls back to the first three products. */
function pickStyle(products: ProductSummary[]) {
  const groups = new Map<string, ProductSummary[]>();
  for (const p of products) groups.set(splitName(p)[0], [...(groups.get(splitName(p)[0]) ?? []), p]);
  const best = [...groups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  return (best.length > 1 ? best : products).slice(0, 4);
}

/** Single style on white: serif name, colour dots, and a track that slides sideways to the chosen colourway. */
export function ColorShowcase({ catalog }: { catalog: ProductSummary[] }) {
  const [products] = useState(() => pickStyle(catalog));
  const n = products.length;
  // pos runs 0..n; pos === n is a copy of the first slide, so the wrap keeps sliding forward instead of rewinding
  const [pos, setPos] = useState(0);
  const [snap, setSnap] = useState(false); // one frame without transition while jumping from the copy back to 0
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);
  const index = pos % n;
  const product = products[index];

  // auto-advance; keyed on pos, so a swatch click restarts the full 2800ms
  useEffect(() => {
    if (paused || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      setManual(false);
      setPos((p) => (p >= n ? 0 : p + 1)); // >= n: transitionend was missed (background tab), restart rather than run off the track
    }, 2800);
    return () => clearTimeout(t);
  }, [pos, paused, n]);

  useEffect(() => {
    if (!snap) return;
    const f = requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
    return () => cancelAnimationFrame(f);
  }, [snap]);

  const slides = n > 1 ? [...products, products[0]] : products;
  const [base, variant] = splitName(product);

  return (
    // pause only for a mouse hover or keyboard focus: a tap on a touch screen must not freeze the cycle
    <section
      id="colours"
      aria-labelledby="colour-title"
      className="isolate scroll-mt-24 bg-stone py-24 md:py-32"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
    >
      <div className="container-x flex flex-col items-center text-center">
        <h2 id="colour-title" className="display text-5xl text-ink sm:text-6xl md:text-7xl">
          {base}
        </h2>
        <p className="mt-3 text-lg font-light text-ink/80 md:text-xl">
          Choose Your Favorite Color
        </p>

        <div className="mt-10 flex items-center gap-8 sm:gap-12" role="radiogroup" aria-label="Colour">
          {products.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={i === index}
              aria-label={splitName(p)[1]}
              onClick={() => {
                setManual(true);
                setPos(i);
              }}
              className="grid size-12 place-items-center rounded-full ring-1 ring-transparent ring-offset-4 transition duration-300 hover:ring-line aria-checked:ring-ink"
            >
              <span className="size-10 rounded-full border border-ink/10 transition-transform duration-300 hover:scale-105" style={{ backgroundColor: swatchOf(p) }} />
            </button>
          ))}
        </div>

        {/* fixed-aspect frame; slides sit side by side and the track moves, so nothing shifts vertically */}
        <div className="mt-12 aspect-[4/3] w-full max-w-xl overflow-hidden">
          <div
            className={`flex h-full ${snap ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"}`}
            style={{ transform: `translateX(-${pos * 100}%)` }}
            onTransitionEnd={(e) => {
              if (e.target !== e.currentTarget || pos !== n) return;
              setSnap(true);
              setPos(0);
            }}
          >
            {slides.map((p, i) => (
              <div key={i === n ? "loop-copy" : p.id} aria-hidden={i !== pos} className="relative h-full w-full shrink-0">
                {p.images[0] && <Image src={p.images[0]} alt={i === pos ? p.name : ""} fill sizes="(min-width: 640px) 36rem, 90vw" className="object-contain" />}
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden className="mx-auto -mt-2 h-3 w-1/2 max-w-xs rounded-[50%] bg-ink/10 blur-md" />

        <p className="mt-10 text-sm text-muted" aria-live={paused || manual ? "polite" : "off"}>
          {variant} · <span className="text-ink">{formatPrice(product.price)}</span>
        </p>
        <Link href={`/product/${product.slug}`} className="caps group mt-4 inline-flex min-h-11 items-center gap-2 text-[11px] text-ink hover:text-crimson">
          Shop this colour <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
        <p className="caps mt-16 text-[11px] tracking-[0.8em] text-ink/70">iFoot</p>
      </div>
    </section>
  );
}
