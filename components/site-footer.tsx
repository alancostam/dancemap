import Link from "next/link";
import { copy } from "@/lib/copy";
import { hasDemoData } from "@/lib/data";
import { PixelField, Rule } from "./brand-graphics";

export async function SiteFooter() {
  const demo = await hasDemoData();
  return (
    <footer className="mx-4 mt-auto flex flex-col gap-0 pb-6 pt-10 text-sm md:mx-6">
      <PixelField cols={64} rows={6} density={0.42} fade="up" seed={11} className="h-auto w-full" />
      <Rule />
      <div className="pt-4">
        <p>
          <span className="font-bold uppercase">{copy.brand.name}</span>
          <span className="ml-3 text-black/60">{copy.footer.location}</span>
        </p>
        <p className="text-black/60">
          {/* No desktop o slogan já está no pé da barra lateral: aqui só no celular. */}
          <span className="lg:hidden">
            {copy.brand.tagline}
            <span aria-hidden="true" className="px-2">•</span>
          </span>
          {copy.footer.tickets}
        </p>
        <nav aria-label={copy.footer.links} className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/participe" className="underline underline-offset-4 hover:no-underline">{copy.footer.signup}</Link>
          <Link href="/sobre" className="underline underline-offset-4 hover:no-underline">{copy.footer.about}</Link>
          <Link href="/privacidade" className="underline underline-offset-4 hover:no-underline">{copy.footer.privacy}</Link>
        </nav>
      </div>
      {demo && (
        <p role="note" className="pt-4 text-xs text-black/60">
          <span className="font-bold text-black">{copy.demo.badge}:</span> {copy.demo.footer}
        </p>
      )}
    </footer>
  );
}
