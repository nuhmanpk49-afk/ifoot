import Image from "next/image";

/** Collection without a photo yet (e.g. Handmade Shoes): branded tile rather than an empty grey box. Add a real photo in Admin → Categories. */
export function NoPhoto({ large = false }: { large?: boolean }) {
  return (
    <span className="absolute inset-0 grid place-items-center bg-maroon">
      <Image src="/brand/logo-light.png" alt="" width={632} height={191} className={large ? "w-1/3" : "w-3/4"} />
    </span>
  );
}
