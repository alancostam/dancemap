import Link from "next/link";
import { copy } from "@/lib/copy";
import { hasDemoData } from "@/lib/data";
import { PixelField, StepRule } from "./brand-graphics";

export async function SiteFooter() {
  const demo = await hasDemoData();
  return (
    <footer className="mx-4 mt-auto flex flex-col gap-0 pb-6 pt-10 text-sm md:mx-6">
      <PixelField cols={64} rows={6} density={0.42} fade="up" seed={11} className="h-auto w-full" />
      <StepRule tone="green" />
      <div className="grid gap-4 pt-4 sm:grid-cols-3">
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
        <p role="note" className="pt-4 text-xs text-black/60">
          <span className="font-bold text-black">{copy.demo.badge}:</span> {copy.demo.footer}
        </p>
      )}
    </footer>
  );
}
