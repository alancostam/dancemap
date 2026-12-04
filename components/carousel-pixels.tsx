"use client";

import { useEffect, useState } from "react";

/**
 * Indicador de posição do carrossel em módulos de pixel: um bloco em sálvia
 * anda em degraus até a casa do destaque visível. Tocar numa casa leva até ele.
 */
export function CarouselPixels({ targetId, labels }: { targetId: string; labels: string[] }) {
  const count = labels.length;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const onScroll = () => {
      const item = el.firstElementChild as HTMLElement | null;
      if (!item) return;
      const w = item.offsetWidth + 16;
      setActive(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / w))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [targetId, count]);

  const go = (i: number) => {
    const el = document.getElementById(targetId);
    const item = el?.children[i] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.offsetLeft - 16, behavior: "smooth" });
  };

  if (count < 2) return null;
  return (
    <div className="relative mt-4 flex gap-1.5 lg:hidden">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => go(i)}
          aria-label={labels[i]}
          aria-current={i === active}
          className="h-2.5 w-2.5 bg-white/25"
        />
      ))}
      {/* Bloco ativo: anda em degraus (pixel), não desliza. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 bg-sage transition-transform duration-300 motion-reduce:transition-none"
        style={{ transform: `translateX(${active * 16}px)`, transitionTimingFunction: "steps(4, end)" }}
      />
    </div>
  );
}
