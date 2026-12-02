import { copy } from "@/lib/copy";
import { Logo } from "./logo";
import { hasDemoData } from "@/lib/data";

export async function SiteFooter() {
  const demo = await hasDemoData();
  return (
    <footer className="bg-green text-sage">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-2 px-4 py-6 text-xs text-sage md:flex-row md:items-baseline md:justify-between md:px-6">
        <p>
          <Logo className="mb-2 block h-6 w-auto" />
          {copy.brand.tagline}
        </p>
        {demo && (
          <p role="note" className="max-w-xl md:text-right">
            <span className="font-medium text-white">{copy.demo.badge}:</span>{" "}
            {copy.demo.footer}
          </p>
        )}
      </div>
    </footer>
  );
}
