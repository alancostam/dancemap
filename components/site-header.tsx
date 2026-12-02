import Link from "next/link";
import { Suspense } from "react";
import { copy } from "@/lib/copy";
import { PixelField, Rule, RuleVertical, SymbolFragment } from "./brand-graphics";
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
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col justify-between py-4 pl-4 pr-6 lg:flex">
      <RuleVertical className="absolute right-0 top-0 h-full" />
      <div className="flex flex-col gap-3 overflow-y-auto">
        <p className="border-b border-dotted border-black pb-3 text-base leading-snug">
          {copy.brand.tagline}
        </p>
        <SiteNav />
      </div>
      {/* Grafismo pontual: fragmento do símbolo + pixels se desfazendo (só em telas altas). */}
      <div aria-hidden="true" className="flex min-h-0 flex-1 flex-col items-end justify-center gap-2 overflow-hidden py-6 [@media(max-height:640px)]:hidden">
        <SymbolFragment part="right" className="h-auto w-24 text-sage" />
        <PixelField cols={8} rows={6} density={0.4} fade="down" tones={["sage", "green"]} seed={21} className="h-auto w-16 self-end" />
      </div>
      <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="block pt-4 text-green">
        <Logo className="h-auto w-full" />
      </Link>
    </aside>
  );
}
