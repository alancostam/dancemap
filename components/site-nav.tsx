import { Suspense } from "react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { getCities } from "@/lib/data";
import { cityPath } from "@/lib/site";
import { NavLink } from "./nav-link";
import { RegionGlyph } from "./region-glyph";

const MAIN = [
  ["/", copy.nav.explore],
  ["/agenda", copy.nav.agenda],
] as const;

function Item({ href, label, size }: { href: string; label: React.ReactNode; size: "lg" | "md" }) {
  return (
    <Suspense
      fallback={
        <Link href={href} className={size === "lg" ? "text-xl leading-tight" : "text-base"}>
          {label}
        </Link>
      }
    >
      <NavLink href={href} size={size}>
        {label}
      </NavLink>
    </Suspense>
  );
}

/** Navegação principal + cidades (barra lateral no desktop, menu no celular). */
export async function SiteNav() {
  const cities = await getCities();
  return (
    <div className="flex flex-col">
      <nav aria-label={copy.nav.label} className="flex flex-col gap-1 border-b border-dotted border-black pb-3">
        {MAIN.map(([href, label]) => (
          <Item key={href} href={href} label={label} size="lg" />
        ))}
      </nav>
      <nav aria-label={copy.nav.cities} className="flex flex-col gap-0.5 border-b border-dotted border-black py-3">
        <p className="mb-1 text-[11px] uppercase tracking-wider text-black/60">{copy.nav.cities}</p>
        {cities.map((c) => (
          <Item
            key={c.slug}
            href={cityPath(c.slug)}
            size="md"
            label={
              <span className="flex items-center gap-2">
                <RegionGlyph uf={c.uf} className="h-4 w-4 shrink-0 text-green" />
                {c.name}, {c.uf}
              </span>
            }
          />
        ))}
      </nav>
    </div>
  );
}
