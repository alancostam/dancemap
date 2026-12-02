import { Suspense } from "react";
import Link from "next/link";
import { copy } from "@/lib/copy";
import { NavLink } from "./nav-link";

const MAIN = [
  ["/", copy.nav.home],
  ["/mapa", copy.nav.explore],
] as const;

function Item({ href, label, size }: { href: string; label: string; size: "lg" | "md" }) {
  return (
    <Suspense
      fallback={
        <Link href={href} className={size === "lg" ? "text-2xl font-bold uppercase leading-tight tracking-tight" : "text-base"}>
          {label}
        </Link>
      }
    >
      <NavLink href={href} size={size}>
        {label}
      </NavLink>
    </Suspense>
  );
}

/** Navegação principal (barra lateral no desktop, menu no celular). */
export function SiteNav() {
  return (
    <div className="flex flex-col">
      <nav aria-label={copy.nav.label} className="flex flex-col gap-1 border-b border-dotted border-black pb-3">
        {MAIN.map(([href, label]) => (
          <Item key={href} href={href} label={label} size="lg" />
        ))}
      </nav>
    </div>
  );
}
