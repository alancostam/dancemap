import Link from "next/link";
import { copy } from "@/lib/copy";
import { exploreHref, type ExploreState } from "@/lib/filters";
import type { ExploreView } from "@/lib/types";

export function ViewToggle({ state }: { state: ExploreState }) {
  const item = (view: ExploreView, label: string) => {
    const active = state.view === view;
    return (
      <Link
        href={exploreHref({ ...state, view, evento: undefined })}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={`rounded-full px-3 py-1 text-sm transition-colors ${
          active ? "bg-ink text-paper" : "text-ink hover:bg-line/60"
        }`}
      >
        {label}
      </Link>
    );
  };
  return (
    <nav
      aria-label={copy.view.label}
      className="inline-flex rounded-full border border-line bg-surface p-0.5"
    >
      {item("mapa", copy.view.map)}
      {item("lista", copy.view.list)}
    </nav>
  );
}
