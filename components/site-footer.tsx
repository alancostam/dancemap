import Link from "next/link";
import { copy } from "@/lib/copy";
import { getCities, hasDemoData } from "@/lib/data";
import { cityPath } from "@/lib/site";
import { RegionTile } from "./region-glyph";

const TONES = ["green", "sage", "black", "white"] as const;

export async function SiteFooter() {
  const [demo, cities] = await Promise.all([hasDemoData(), getCities()]);
  return (
    <footer className="mx-4 mt-auto flex flex-col gap-6 border-t border-dotted border-black py-6 text-sm md:mx-6">
      <nav aria-label={copy.footer.citiesTitle} className="flex flex-col gap-3">
        <p className="text-[11px] uppercase tracking-wider text-black/60">{copy.footer.citiesTitle}</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          <li>
            <Link href="/" className="block hover:opacity-90">
              <RegionTile uf="BR" label="BRASIL" tone="green" />
            </Link>
          </li>
          {cities.map((c, i) => (
            <li key={c.slug}>
              <Link href={cityPath(c.slug)} className="block hover:opacity-90">
                <RegionTile
                  uf={c.uf}
                  label={`${c.name.toUpperCase()} · ${c.uf}`}
                  tone={TONES[(i + 1) % TONES.length]}
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="grid gap-4 border-t border-dotted border-black pt-4 sm:grid-cols-3">
        <div>
          <p className="font-bold uppercase">{copy.brand.name}</p>
          <p className="text-black/60">{copy.brand.tagline}</p>
        </div>
        <div className="flex flex-col">
          <Link href="/" className="hover:underline">{copy.nav.explore}</Link>
          <Link href="/agenda" className="hover:underline">{copy.nav.agenda}</Link>
        </div>
        <p className="text-black/60">{copy.footer.tickets}</p>
      </div>
      {demo && (
        <p role="note" className="text-xs text-black/60">
          <span className="font-bold text-black">{copy.demo.badge}:</span> {copy.demo.footer}
        </p>
      )}
    </footer>
  );
}
