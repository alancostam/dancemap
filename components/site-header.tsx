import Link from "next/link";
import { Suspense } from "react";
import { copy } from "@/lib/copy";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SiteNav } from "./site-nav";

/** Barra superior do celular (no desktop, a navegação fica na barra lateral). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white lg:hidden">
      <div className="mx-4 flex h-14 items-center justify-between border-b border-dotted border-black">
        <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="text-green">
          <Logo className="h-7 w-auto" />
        </Link>
        <Suspense fallback={null}>
          <MobileMenu>
            <SiteNav />
          </MobileMenu>
        </Suspense>
      </div>
    </header>
  );
}

/** Barra lateral do desktop: navegação no topo e logo no pé, como assinatura. */
export function SiteSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col justify-between border-r border-black px-4 py-4 lg:flex">
      <div className="flex flex-col gap-3 overflow-y-auto">
        <p className="border-b border-dotted border-black pb-3 text-base leading-snug">
          {copy.brand.tagline}
        </p>
        <SiteNav />
      </div>
      <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="block pt-4 text-green">
        <Logo className="h-auto w-full" />
      </Link>
    </aside>
  );
}
