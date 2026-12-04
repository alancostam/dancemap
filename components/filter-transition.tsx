"use client";

import { useRef } from "react";

/**
 * Quando a chave (os filtros) muda, a lista é remontada e os cards entram em
 * sequência. Na primeira exibição não há animação, para não atrasar a página.
 */
export function FilterTransition({ k, children }: { k: string; children: React.ReactNode }) {
  const first = useRef(k);
  const changed = first.current !== k;
  return (
    <div key={k} className={changed ? "dm-stagger" : undefined}>
      {children}
    </div>
  );
}
