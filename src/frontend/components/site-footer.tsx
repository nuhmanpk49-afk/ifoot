import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { Logo } from "@/frontend/components/logo";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { brand, formatPhone } from "@/lib/config";
import { getCategories } from "@/backend/services/catalog";

export async function SiteFooter() {
  // from the database, so a category added in Admin (e.g. Flats) appears here automatically
  const categories = await getCategories();

  return (
    <footer className="overflow-hidden bg-ink text-ivory/70">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 pt-14 pb-10 sm:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-16">
        <div className="col-span-2 space-y-5 lg:col-span-1">
          <Logo light className="h-9 w-auto" />
          <p className="max-w-xs font-serif text-xl leading-snug text-ivory italic">{brand.tagline}</p>
          <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-ghost-light min-h-11 px-5 text-[10px]">
            <WhatsAppIcon className="size-4" /> Order on WhatsApp
          </a>
        </div>

        <FooterCol title="Shop">
          {categories.map((c) => (
            <li key={c.slug}>
              <FooterLink href={`/collections/${c.slug}`}>{c.name}</FooterLink>
            </li>
          ))}
          <li>
            <FooterLink href="/shop?flag=new">New Arrivals</FooterLink>
          </li>
        </FooterCol>

        <FooterCol title="iFoot">
          <li><FooterLink href="/about">About</FooterLink></li>
          <li><FooterLink href="/policies/shipping">Shipping Policy</FooterLink></li>
          <li><FooterLink href="/policies/returns">Return Policy</FooterLink></li>
          <li><FooterLink href="/policies/privacy">Privacy Policy</FooterLink></li>
          <li>
            <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-ivory">
              <InstagramIcon className="size-4 text-champagne" /> Instagram
            </a>
          </li>
        </FooterCol>

        <FooterCol title="Contact" className="col-span-2 lg:col-span-1">
          {brand.contacts.map((c) => (
            <li key={c.phone}>
              <a href={`tel:+91${c.phone}`} className="flex items-center gap-2.5 tabular-nums transition-colors hover:text-ivory">
                <Phone className="size-3.5 text-rose" strokeWidth={1.6} /> {formatPhone(c.phone)}
              </a>
            </li>
          ))}
          <li>
            <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition-colors hover:text-ivory">
              <WhatsAppIcon className="size-3.5 text-rose" /> WhatsApp us
            </a>
          </li>
          <li className="flex gap-2.5">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-rose" strokeWidth={1.6} />
            <address className="leading-relaxed not-italic">{brand.address.join(", ")}</address>
          </li>
        </FooterCol>
      </div>
      {/* watermark strip: sized and padded so the whole word always fits, never cropped at the top or sides */}
      <div aria-hidden className="pointer-events-none overflow-hidden px-4 pt-2 pb-6 text-center select-none">
        <p className="font-serif text-[clamp(3.2rem,11vw,8.5rem)] leading-[0.9] font-medium tracking-tight text-champagne/[0.1]">iFoot</p>
      </div>
      <div className="border-t border-ivory/10">
        {/* bottom padding keeps the floating WhatsApp button clear of the copyright line */}
        <div className="container-x flex flex-col gap-2 pt-5 pb-24 text-xs text-ivory/50 sm:flex-row sm:justify-between sm:pb-6 sm:pr-24">
          <p>© {brand.founded}–present {brand.name}, a unit of {brand.company}.</p>
          <p>Handmade in Kerala, India</p>
        </div>
      </div>
    </footer>
  );
}

// Lucide dropped brand glyphs; the Instagram mark as strokes, sized like the other footer icons.
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="transition-colors hover:text-ivory">
      {children}
    </Link>
  );
}

function FooterCol({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="caps mb-4 text-[10px] text-ivory/40">{title}</h2>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}
