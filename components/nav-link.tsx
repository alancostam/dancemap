"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`text-sm font-medium text-sage underline-offset-[6px] hover:text-white hover:underline ${
        active ? "underline decoration-2" : ""
      }`}
    >
      {children}
    </Link>
  );
}
