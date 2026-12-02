"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { copy } from "@/lib/copy";

/** Menu do celular: abre a navegação em tela cheia e fecha ao trocar de página. */
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [last, setLast] = useState(pathname);
  if (last !== pathname) {
    setLast(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-celular"
        aria-label={open ? copy.nav.close : copy.nav.open}
        className="flex h-10 w-10 items-center justify-center"
      >
        <span aria-hidden="true" className="flex w-7 flex-col gap-1.5">
          <span className={`h-px bg-black transition ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-px bg-black transition ${open ? "opacity-0" : ""}`} />
          <span className={`h-px bg-black transition ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </span>
      </button>
      <div
        id="menu-celular"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-white px-4 py-4"
      >
        {children}
      </div>
    </>
  );
}
