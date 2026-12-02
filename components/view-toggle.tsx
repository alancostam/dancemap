import Link from "next/link";
import { copy } from "@/lib/copy";
import { exploreHref, type ExploreState } from "@/lib/filters";
import type { ExploreView } from "@/lib/types";

export function ViewToggle({ state }: { state: ExploreState }) {
  const item = (view: ExploreView, label: string) => {
    const active = state.view === view;
    return (
      <Link
        href={exploreHref({ ...state, view, evento: undefined, foco: undefined })}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={` px-3 py-1 text-sm transition-colors ${
          active ? "bg-black text-white" : "text-black hover:bg-black/10"
        }`}
      >
        {label}
      </Link>
    );
  };
  return (
    <nav
      aria-label={copy.view.label}
      className="inline-flex bg-black/[0.06] p-0.5"
    >
      {item("mapa", copy.view.map)}
      {item("lista", copy.view.list)}
    </nav>
  );
}
