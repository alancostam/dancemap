import { copy } from "@/lib/copy";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center border border-dashed border-black px-2 py-0.5 text-[10px] uppercase tracking-wider text-black ${className}`}
    >
      {copy.demo.badge}
    </span>
  );
}
