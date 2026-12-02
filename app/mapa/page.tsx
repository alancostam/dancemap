import type { Metadata } from "next";
import { Suspense } from "react";
import { Explorer, ExplorerFallback } from "@/components/explorer";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Mapa",
  description: "Mapa dos eventos de música eletrônica no Brasil, por cidade.",
  alternates: { canonical: "/mapa" },
};

export default function MapPage(props: PageProps<"/mapa">) {
  return (
    <main className="flex flex-1 flex-col">
      <h1 className="sr-only">
        {copy.explore.title}: {copy.brand.tagline}
      </h1>
      <Suspense fallback={<ExplorerFallback />}>
        <Explorer searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
