import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Intro } from "@/frontend/components/intro";
import { ColorShowcase } from "@/frontend/components/home/color-showcase";
import { Hero } from "@/frontend/components/home/hero";
import { PromoBanner } from "@/frontend/components/home/promo-banner";
import { WeDeliver } from "@/frontend/components/home/we-deliver";
import { ProductCard } from "@/frontend/components/product-card";
import { brand } from "@/lib/config";
import { getFeaturedProducts, getHeroBanners, getProducts, getReviews } from "@/backend/services/catalog";

export async function HomeView() {
  const [featured, arrivals, reviews, catalog, banners] = await Promise.all([
    getFeaturedProducts(),
    getProducts({ flag: "new" }, 6),
    getReviews(),
    getProducts(),
    getHeroBanners(),
  ]);

  return (
    <>
      <Intro />

      {/* B — CINEMATIC HERO */}
      <Hero slides={banners.map((b) => ({ src: b.desktopImage, mobileSrc: b.mobileImage || undefined, alt: b.alt || b.title, label: b.title, href: b.href || "/collections" }))} />

      {/* D — FEATURED FOOTWEAR: two-up on phones (nothing runs off the edge), four-up on desktop */}
      {featured.length > 0 && (
        <section aria-labelledby="featured-title" className="bg-ivory py-16 md:py-24">
          <div className="container-x">
            <SectionHeading id="featured-title" label="Featured footwear" title={<>The <em>edit</em></>} href="/shop" cta="Shop all" />
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CHOOSE YOUR COLOUR: one style, every colourway */}
      {catalog.length > 0 && <ColorShowcase catalog={catalog} />}

      {/* WE DELIVER: tilted card carousel on sand */}
      {catalog.length > 0 && <WeDeliver products={(arrivals.length >= 3 ? arrivals : catalog).slice(0, 8)} />}

      {/* G — BRAND STORY */}
      <section className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[12/7] self-center overflow-hidden">
          <div className="absolute -inset-y-[6%] inset-x-0" data-parallax="0.12">
            <Image src="/images/editorial/mules-champagne-lace-001-wide.webp" alt="A pair of champagne lace mules (AI-generated concept image)" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-center" />
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <p className="eyebrow">Our Story</p>
          <h2 className="display mt-4 text-5xl md:text-6xl">
            Step into Comfort. <em className="text-crimson">Walk with Confidence.</em>
          </h2>
          <p className="mt-6 leading-relaxed text-muted">
            Founded in {brand.founded} by {brand.founder}, iFoot — a unit of {brand.company} — has become a trusted name in Kerala&apos;s footwear industry. From
            Faroke, Kozhikode, we craft handmade shoes and wedding chappals that blend comfort, style and durability.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {brand.facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end gap-2 border-t border-ink/20 pt-4">
                <dt className="text-[11px] leading-snug tracking-wider text-muted uppercase">{f.label}</dt>
                <dd className="display text-4xl text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* REMINDER BANNER: flat dusty rose band */}
      {catalog.length > 0 && <PromoBanner products={catalog} />}

      {/* CRAFTSMANSHIP + WHY IFOOT */}
      {/* isolate keeps this section's layers below the sticky header (z-40); scroll-mt clears it on anchor jumps */}
      <section id="craftsmanship" className="isolate scroll-mt-24 bg-ink py-20 text-ivory md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow text-champagne">Craftsmanship</p>
            <h2 className="display mt-4 text-5xl md:text-6xl">
              Made by hand, <em className="text-champagne">in Faroke.</em>
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-ivory/75">
              Every pair is made in our own manufacturing unit by a team of over 25 skilled craftspeople. We embrace modern materials and innovative techniques while
              staying rooted in the handwork that has defined iFoot since {brand.founded}.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-ivory/85">
              <li>— In-house manufacturing unit in Faroke</li>
              <li>— Daily production capacity of 500 pairs</li>
              <li>— Wholesale outlet on Cherootty Road, Calicut</li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <div className="relative mt-10 aspect-[5/4] overflow-hidden">
              <Image src="/images/products/mules-black-lace-001-detail.webp" alt="Close-up of black floral lace on a pointed mule (AI-generated concept image)" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover object-center" />
            </div>
            <div className="relative mb-10 aspect-[5/4] overflow-hidden">
              <Image src="/images/products/high-heels-001-detail.webp" alt="Close-up of a crimson patent slingback (AI-generated concept image)" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover object-center" />
            </div>
          </div>
        </div>

        <ul className="container-x mt-20 grid divide-y divide-ivory/10 border-t border-ivory/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            { title: "Best Quality", text: "Premium, long-lasting footwear crafted by skilled hands." },
            { title: "Affordable Price", text: "Stylish footwear made to be worn every day, at fair prices." },
            { title: "Trendy Collections", text: "Modern designs, from casual flats to wedding chappals." },
          ].map(({ title, text }, i) => (
            <li key={title} className="py-8 md:px-8 md:first:pl-0">
              <p className="caps text-[10px] text-rose">0{i + 1}</p>
              <h3 className="display mt-3 text-3xl">{title}</h3>
              <p className="mt-2 text-sm text-ivory/65">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* GENUINE REVIEWS (only when the admin has published some) */}
      {reviews.length > 0 && (
        <section className="container-x py-20 md:py-24">
          <SectionHeading label="Customer words" title={<>Trusted, <em>step after step</em></>} href="/shop" cta="Shop the collection" />
          <div className="mt-12 grid gap-px bg-ink/10 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="flex flex-col bg-ivory p-8">
                <div className="flex gap-0.5 text-crimson" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-25"}`} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-serif text-xl leading-snug italic">&ldquo;{r.body}&rdquo;</blockquote>
                <figcaption className="caps mt-6 text-[10px] text-muted">
                  {r.author}
                  {r.location && ` · ${r.location}`}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

    </>
  );
}

function SectionHeading({ id, label, title, href, cta }: { id?: string; label: string; title: React.ReactNode; href: string; cta: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {/* boxed label, as in the reference's "NEW IN : FW24" tag */}
        <p className="caps inline-block border border-ink px-2 py-1 text-[10px]">{label}</p>
        <h2 id={id} className="display mt-4 text-5xl md:text-6xl [&_em]:text-crimson">
          {title}
        </h2>
      </div>
      <Link href={href} className="caps group inline-flex items-center gap-2 py-2 text-[11px] hover:text-crimson">
        {cta} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
