import Link from "next/link";
import { Suspense } from "react";
import { copy } from "@/lib/copy";
import { Rule, RuleVertical } from "./brand-graphics";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NotOnMap } from "./not-on-map";
import { SearchIcon } from "./search-icon";
import { SidebarAgenda } from "./sidebar-agenda";
import { SidebarSearch } from "./sidebar-search";
import { SiteNav } from "./site-nav";

/** Barra superior do celular (no desktop, a navegação fica na barra lateral). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white lg:hidden">
      <div className="mx-4 flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="text-green">
          <Logo className="h-10 w-auto" draw="logo-draw-mobile" />
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/busca"
            aria-label={copy.search.label}
            className="flex h-10 w-10 items-center justify-center"
          >
            <SearchIcon />
          </Link>
          <MobileNav />
        </div>
      </div>
      <div className="px-4">
        <Rule />
      </div>
    </header>
  );
}

/** Barra lateral do desktop: logo e navegação no topo, resumo vivo da agenda e slogan no pé. */
export function SiteSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-4 py-4 pl-4 pr-6 lg:flex">
      <RuleVertical className="absolute right-0 top-0 h-full" />
      <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="block text-green">
        <Logo className="h-auto w-full" draw="logo-draw-desktop" />
      </Link>
      <div className="border-t border-dotted border-black pt-3">
        <SiteNav />
      </div>
      <SidebarSearch />
      <NotOnMap>
        <div className="pt-6">
          <Suspense fallback={null}>
            <SidebarAgenda />
          </Suspense>
        </div>
      </NotOnMap>
      {/* Slogan no pé da barra lateral. */}
      <p className="mt-auto text-base leading-snug">{copy.brand.tagline}</p>
    </aside>
  );
}
