import { Suspense } from "react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { MobileNavLinks } from "./mobile-nav-links";

const ITEMS = [
  { href: "/", label: copy.nav.home },
  { href: "/mapa", label: copy.nav.explore },
];

const BASE = "border-b-2 py-1 text-base font-bold uppercase tracking-tight";

/** Navegação do celular sempre à vista: só Agenda e Mapa, sem menu escondido. */
export function MobileNav() {
  return (
    <nav aria-label={copy.nav.label}>
      <Suspense
        fallback={
          <ul className="flex items-center gap-5">
            {ITEMS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={`${BASE} border-transparent`}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        }
      >
        <MobileNavLinks items={ITEMS} base={BASE} />
      </Suspense>
    </nav>
  );
}
