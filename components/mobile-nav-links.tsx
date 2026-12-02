"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Itens da navegação do celular; a página atual ganha sublinhado verde. */
export function MobileNavLinks({
  items,
  base,
}: {
  items: { href: string; label: string }[];
  base: string;
}) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-5">
      {items.map((i) => {
        const active = i.href === "/" ? pathname === "/" : pathname.startsWith(i.href);
        return (
          <li key={i.href}>
            <Link
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`${base} ${active ? "border-green text-green" : "border-transparent hover:border-black"}`}
            >
              {i.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
