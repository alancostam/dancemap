import { copy } from "@/lib/copy";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border border-dashed border-ink/60 bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink ${className}`}
    >
      {copy.demo.badge}
    </span>
  );
}
