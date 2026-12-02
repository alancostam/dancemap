"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Item de navegação; a página atual ganha um ponto verde, como marcador do mapa. */
export function NavLink({
  href,
  children,
  size = "lg",
  onNavigate,
}: {
  href: string;
  children: React.ReactNode;
  size?: "lg" | "md";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between gap-2 hover:underline ${
        size === "lg" ? "text-2xl font-bold uppercase leading-tight tracking-tight" : "text-base leading-snug"
      }`}
    >
      <span>{children}</span>
      {active && <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-green" />}
    </Link>
  );
}
