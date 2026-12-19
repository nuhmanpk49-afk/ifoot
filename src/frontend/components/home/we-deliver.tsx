"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/config";
import type { ProductSummary } from "@/backend/services/catalog";

const strip = ["Handmade in Kerala", "Delivered to your door", "Durable craft", "Order on WhatsApp"];

/**
 * Sand stage: one white card in focus, neighbours tilted and peeking at the sides. Advances every 1.3s while on screen;
 * keeps running on hover/tap, pauses only for keyboard focus. Arrows, side taps or swipe move it too.
 */
export function WeDeliver({ products }: { products: ProductSummary[] }) {
  const [active, setActive] = useState(0);
  const touchX = useRef(0);
  const n = products.length;
  const go = (d: number) => setActive((a) => (a + d + n) % n);
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  // timer restarts on every change, so a manual step also gets a full 1.3s
  useEffect(() => {
    if (paused || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root.current!);
    const t = setInterval(() => visible && document.visibilityState === "visible" && setActive((a) => (a + 1) % n), 1300);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [paused, n, active]);

  return (
    <section
      ref={root}
      aria-labelledby="deliver-title"
      aria-roledescription="carousel"
      className="overflow-x-clip bg-champagne pt-20 md:pt-28"
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
    >
      <div className="container-x flex flex-col items-center text-center">
        <h2 id="deliver-title" className="rounded-full bg-ink px-8 py-3 text-2xl font-semibold tracking-tight text-ivory md:px-10 md:text-4xl">
          We Deliver
        </h2>
        <p className="mt-5 max-w-sm text-sm text-ink/70">Pick your pair, order on WhatsApp, and we bring it to your address.</p>

        <div
          data-overlay
          className="relative mt-12 h-[26rem] w-full max-w-4xl touch-pan-y sm:h-[30rem]"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {products.map((p, i) => {
            // position relative to the active card, wrapped: -1 left, 0 centre, 1 right, anything else hidden behind
            let pos = (i - active + n) % n;
            if (pos > n / 2) pos -= n;
            const side = Math.abs(pos) === 1;
            return (
              <div
                key={p.id}
                onClick={side ? () => go(pos) : undefined}
                style={{ transform: `translateX(calc(-50% + ${pos * 78}%)) rotate(${pos * 9}deg) scale(${pos === 0 ? 1 : 0.86})` }}
                className={`absolute top-0 left-1/2 flex h-full w-[68%] flex-col rounded-2xl bg-white p-5 shadow-xl shadow-ink/10 transition-[transform,opacity] duration-[900ms] ease-luxe sm:w-80 ${
                  pos === 0 ? "z-20 opacity-100" : side ? "z-10 cursor-pointer opacity-90" : "pointer-events-none z-0 opacity-0"
                }`}
              >
                {/* off-centre cards are inert (not focusable, hidden from screen readers); taps fall through to the card, which steps to it */}
                <Link href={`/product/${p.slug}`} inert={pos !== 0} className="group flex flex-1 flex-col">
                  {/* stone frame doubles as the loading state; eager so cards parked off-stage are ready before they slide in */}
                  <div className="relative flex-1 overflow-hidden rounded-xl bg-cream">
                    {p.images[0] ? (
                      <Image src={p.images[0]} alt={p.name} fill loading="eager" sizes="(min-width: 640px) 18rem, 60vw" className="object-cover object-center transition-transform duration-700 ease-luxe group-hover:scale-105" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-serif text-3xl text-ink/20 italic">iFoot</span>
                    )}
                  </div>
                  <p className="caps mt-4 text-[11px] leading-snug text-ink group-hover:text-crimson">{p.name}</p>
                  <p className="mt-1 text-sm text-muted">{formatPrice(p.price)}</p>
                </Link>
              </div>
            );
          })}
        </div>

        {n > 1 && (
          <div className="mt-8 flex items-center gap-4">
            <button type="button" aria-label="Previous product" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-ivory">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next product" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-ivory">
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* feature strip: second copy is decorative, as in the header ticker */}
      <div className="mt-16 overflow-hidden border-t border-ink/10 py-5 md:mt-20">
        <div className="marquee flex w-max motion-reduce:mx-auto">
          {[0, 1].map((copy) => (
            <p key={copy} aria-hidden={copy === 1} className={`flex shrink-0 ${copy ? "motion-reduce:hidden" : ""}`}>
              {[...strip, ...strip].map((t, i) => (
                <span key={i} className="flex items-center gap-10 pr-10 text-xl whitespace-nowrap text-ink/80 md:text-2xl">
                  {t} <span className="text-crimson">·</span>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
