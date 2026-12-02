import { formatShortDate, formatTime, formatWeekday } from "@/lib/dates";

/** Bloco tipográfico com a data; ocupa o lugar da arte enquanto não há imagem. */
export function EventDateTile({
  startsAt,
  size = "md",
  timeTbd = false,
}: {
  startsAt: string;
  size?: "md" | "lg";
  timeTbd?: boolean;
}) {
  const [day, month] = formatShortDate(startsAt).split(" ");
  const big = size === "lg";
  return (
    <div
      className={`flex shrink-0 flex-col justify-between bg-green text-sage ${
        big ? "aspect-[4/3] w-full p-4" : "h-24 w-20 p-2.5"
      }`}
      aria-hidden="true"
    >
      <span className="font-mono text-[11px] uppercase tracking-wider opacity-70">
        {formatWeekday(startsAt)}
        {!timeTbd && ` · ${formatTime(startsAt)}`}
      </span>
      <span className="leading-none">
        <span
          className={`block font-semibold tracking-tight ${big ? "text-6xl" : "text-3xl"}`}
        >
          {day}
        </span>
        <span
          className={`block font-mono uppercase tracking-wider ${big ? "text-base" : "text-xs"}`}
        >
          {month}
        </span>
      </span>
    </div>
  );
}
