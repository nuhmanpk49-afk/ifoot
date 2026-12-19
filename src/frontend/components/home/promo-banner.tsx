import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { brand } from "@/lib/config";
import type { ProductSummary } from "@/backend/services/catalog";

// cascade: each pair sits a little lower and further right, tilting the other way, falling toward the bag
const placements = [
  { pos: "top-[4%] left-[18%] w-[46%] -rotate-12", drift: "0.35" },
  { pos: "top-[26%] left-[44%] w-[44%] rotate-[10deg]", drift: "0.25" },
  { pos: "top-[48%] left-[12%] w-[40%] -rotate-6", drift: "0.15" },
];

/** Editorial reminder on dusty rose: serif headline left, pairs floating down into an iFoot bag on the right. */
export function PromoBanner({ products }: { products: ProductSummary[] }) {
  const pairs = products.filter((p) => p.images[0]).slice(0, placements.length);

  return (
    <section aria-labelledby="promo-title" className="overflow-hidden bg-rose">
      <div className="container-x grid items-center gap-6 pt-28 pb-20 md:grid-cols-2 md:py-12">
        <div className="text-ink md:py-28">
          <h2 id="promo-title" className="display max-w-md text-5xl leading-[1.05] text-burgundy italic md:text-6xl lg:text-7xl">
            Don&apos;t Forget Your Pair
          </h2>
          <hr className="mt-8 w-28 border-white" />
          <p className="mt-6 max-w-xs text-lg leading-snug font-light">Delivered to your door · Order on WhatsApp</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/cart" className="btn-primary">
              View your bag
            </Link>
            <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          </div>
        </div>

        <div aria-hidden className="relative mx-auto aspect-[4/5] w-full max-w-md md:max-w-none">
          {pairs.map((p, i) => (
            <div key={p.id} className={`absolute ${placements[i].pos}`}>
              <div data-parallax={placements[i].drift}>
                <Image src={p.images[0]} alt="" width={600} height={480} sizes="(min-width: 768px) 20vw, 40vw" className="h-auto w-full rounded-md object-contain shadow-2xl shadow-ink/25" />
              </div>
            </div>
          ))}
          {/* the bag: burgundy paper body, deeper burgundy rope handle, champagne logotype */}
          <div className="absolute right-[6%] bottom-0 z-10 w-[46%]">
            <div className="mx-auto h-16 w-1/2 rounded-t-full border-[5px] border-b-0 border-crimson-dark md:h-20" />
            <div className="grid aspect-[5/4] place-items-center rounded-sm border border-champagne/20 bg-burgundy shadow-2xl shadow-ink/30">
              <span className="font-serif text-3xl text-champagne italic md:text-4xl">iFoot</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
