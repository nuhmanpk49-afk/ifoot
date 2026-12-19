"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { brand } from "@/lib/config";

const KEY = "ifoot-intro-seen";
const noop = () => () => {};

/** Runs in <head> before first paint so returning visitors never see the overlay flash. */
export const introHeadScript = `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.introSeen="1"}catch(e){}`;

/**
 * Brand opening shown once per browser session on the homepage: dark maroon-to-obsidian field,
 * the iFoot mark, the tagline and a progress line. Lifts by itself, on Skip, or as soon as the visitor scrolls or presses a key.
 * With NEXT_PUBLIC_INTRO_VIDEO set, desktop plays that film instead of the title sequence.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const [finished, setFinished] = useState(false);
  const seen = useSyncExternalStore(noop, () => Boolean(document.documentElement.dataset.introSeen), () => false);
  const useVideo = useSyncExternalStore(noop, () => Boolean(brand.introVideo) && matchMedia("(min-width: 768px)").matches, () => false);
  const done = finished || seen;
  const leaving = useRef(false);

  function finish() {
    if (leaving.current) return; // skip, scroll and the auto-finish can race
    leaving.current = true;
    sessionStorage.setItem(KEY, "1");
    gsap.to(root.current, {
      yPercent: -100,
      duration: 0.9,
      ease: "power4.inOut",
      onComplete: () => {
        document.documentElement.dataset.introSeen = "1";
        setFinished(true);
      },
    });
  }

  useEffect(() => {
    // hydration renders the server snapshot (not seen) first: check the head-script flag directly so returning visitors never get a scroll-lock flash
    if (done || document.documentElement.dataset.introSeen) return;
    document.documentElement.style.overflow = "hidden";
    skip.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key !== "Tab" && finish();
    addEventListener("wheel", finish, { passive: true });
    addEventListener("touchmove", finish, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("wheel", finish);
      removeEventListener("touchmove", finish);
      removeEventListener("keydown", onKey);
    };
  }, [done]);

  useGSAP(
    () => {
      // same head-script check as the effect above: hydration renders "not seen" once, and that pass must not start a timeline
      if (done || useVideo || document.documentElement.dataset.introSeen) return;
      const total = matchMedia("(max-width: 767px)").matches ? 3 : 3.8; // seconds on screen; shorter on phones
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(".intro-glow", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 1.6 }, 0)
        .fromTo(".intro-logo", { clipPath: "inset(0 100% 0 0)", opacity: 1 }, { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "power4.inOut" }, 0.2)
        .from(".intro-tag span", { yPercent: 110, opacity: 0, stagger: 0.07, duration: 0.8 }, 0.9)
        .fromTo(".intro-progress", { scaleX: 0 }, { scaleX: 1, duration: total, ease: "none" }, 0)
        .call(finish, undefined, total);
    },
    { scope: root, dependencies: [done, useVideo], revertOnUpdate: true },
  );

  if (done) return null;

  return (
    <div
      id="ifoot-intro"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="iFoot brand introduction"
      className="fixed inset-0 z-[100] overflow-hidden bg-[linear-gradient(160deg,#2a0912_0%,#14090c_60%,#0d090a_100%)] text-ivory"
    >
      {useVideo ? (
        <video className="absolute inset-0 size-full object-cover" src={brand.introVideo} autoPlay muted playsInline poster="/images/editorial/high-heels-001-wide.webp" onEnded={finish} />
      ) : (
        <>
          <div aria-hidden className="intro-glow absolute top-1/2 left-1/2 size-[80vmax] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(110_31_42/0.45),transparent)] opacity-0" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-7 px-6 text-center">
              <Image src="/brand/logo-light.png" alt="iFoot" width={632} height={191} priority className="intro-logo h-auto w-[min(62vw,22rem)] opacity-0" />
              <p className="intro-tag overflow-hidden font-serif text-2xl text-ivory/85 italic md:text-4xl" aria-label={brand.tagline}>
                {brand.tagline.split(" ").map((w, i) => (
                  <span key={i} className="mr-[0.25em] inline-block" aria-hidden>
                    {w}
                  </span>
                ))}
              </p>
            </div>
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-ivory/10">
            <div className="intro-progress h-full origin-left scale-x-0 bg-rose" />
          </div>
        </>
      )}

      <button
        ref={skip}
        type="button"
        onClick={finish}
        className="absolute top-5 right-5 z-10 min-h-11 border border-ivory/30 px-5 text-[11px] font-semibold tracking-[0.2em] text-ivory/90 uppercase transition-colors hover:border-ivory hover:bg-ivory hover:text-ink"
      >
        Skip Intro
      </button>
    </div>
  );
}
