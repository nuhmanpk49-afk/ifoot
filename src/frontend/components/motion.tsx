"use client";

import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Site-wide scroll motion, kept to transform-only parallax so content is never hidden waiting on a fade:
 *  data-parallax="0.15"  subtle vertical drift relative to scroll
 */
export function Motion() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax) || 0.15;
          gsap.fromTo(el, { yPercent: -amount * 50 }, { yPercent: amount * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } });
        });
      });
      // content that streams in after mount (Suspense) changes layout
      const t = setTimeout(() => ScrollTrigger.refresh(), 600);
      return () => clearTimeout(t);
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
