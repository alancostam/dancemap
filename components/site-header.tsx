import Link from "next/link";
import { copy } from "@/lib/copy";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight"
          aria-label={`${copy.brand.name}, página inicial`}
        >
          Dance<span className="font-normal">Map</span>
        </Link>
        <nav aria-label="Principal">
          <Link
            href="/"
            className="text-sm font-medium underline decoration-2 underline-offset-[6px]"
            aria-current="page"
          >
            {copy.nav.explore}
          </Link>
        </nav>
      </div>
    </header>
  );
}
