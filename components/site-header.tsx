import Link from "next/link";
import { Suspense } from "react";
import { copy } from "@/lib/copy";
import { Rule, RuleVertical } from "./brand-graphics";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SiteNav } from "./site-nav";

/** Barra superior do celular (no desktop, a navegação fica na barra lateral). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white lg:hidden">
      <div className="mx-4 flex h-[55px] items-center justify-between">
        <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="text-green">
          <Logo className="h-7 w-auto" />
        </Link>
        <Suspense fallback={null}>
          <MobileMenu>
            <SiteNav />
          </MobileMenu>
        </Suspense>
      </div>
      <div className="px-4">
        <Rule />
      </div>
    </header>
  );
}

/** Barra lateral do desktop: navegação no topo e logo no pé, como assinatura. */
export function SiteSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-4 py-4 pl-4 pr-6 lg:flex">
      <RuleVertical className="absolute right-0 top-0 h-full" />
      <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="block text-green">
        <Logo className="h-auto w-full" />
      </Link>
      <div className="border-t border-dotted border-black pt-3">
        <SiteNav />
      </div>
      {/* Slogan no pé da barra lateral. */}
      <p className="mt-auto text-base leading-snug">{copy.brand.tagline}</p>
    </aside>
  );
}
