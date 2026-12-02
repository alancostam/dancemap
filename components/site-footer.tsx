import { copy } from "@/lib/copy";
import { hasDemoData } from "@/lib/data";

export async function SiteFooter() {
  const demo = await hasDemoData();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-2 px-4 py-6 text-xs text-muted md:flex-row md:items-baseline md:justify-between md:px-6">
        <p>
          <span className="font-semibold text-ink">{copy.brand.name}</span>{" "}
          · {copy.brand.tagline}
        </p>
        {demo && (
          <p role="note" className="max-w-xl md:text-right">
            <span className="font-medium text-ink">{copy.demo.badge}:</span>{" "}
            {copy.demo.footer}
          </p>
        )}
      </div>
    </footer>
  );
}
