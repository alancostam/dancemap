import { Suspense } from "react";
import { Explorer, ExplorerFallback } from "@/components/explorer";
import { copy } from "@/lib/copy";

export default function ExplorePage(props: PageProps<"/">) {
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
