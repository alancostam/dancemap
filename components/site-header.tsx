import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { copy } from "@/lib/copy";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-green text-sage">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 md:px-6">
        <Link href="/" aria-label={`${copy.brand.name}, página inicial`} className="-my-1 block">
          <Logo className="h-8 w-auto" />
        </Link>
        <nav aria-label={copy.nav.label} className="flex items-center gap-5">
          {(
            [
              ["/", copy.nav.explore],
              ["/agenda", copy.nav.agenda],
            ] as const
          ).map(([href, label]) => (
            <Suspense
              key={href}
              fallback={
                <Link href={href} className="text-sm font-medium text-sage">
                  {label}
                </Link>
              }
            >
              <NavLink href={href}>{label}</NavLink>
            </Suspense>
          ))}
        </nav>
      </div>
    </header>
  );
}
