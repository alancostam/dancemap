import { formatShortDate, formatTime, formatWeekday } from "@/lib/dates";
import { PixelField } from "./brand-graphics";

/** Bloco tipográfico com a data, no verde da marca; substitui a arte quando não há imagem. */
export function EventDateTile({
  startsAt,
  size = "md",
  timeTbd = false,
}: {
  startsAt: string;
  size?: "md" | "lg" | "card";
  timeTbd?: boolean;
}) {
  const [day, month] = formatShortDate(startsAt).split(" ");
  const box = {
    md: "h-24 w-20 p-2.5",
    card: "aspect-[4/5] w-full p-4",
    lg: "aspect-[4/5] w-full p-6",
  }[size];
  const dayCls = { md: "text-3xl", card: "text-7xl", lg: "text-8xl" }[size];
  return (
    <div className={`relative flex shrink-0 flex-col justify-between overflow-hidden bg-green text-sage ${box}`} aria-hidden="true">
      {size !== "md" && (
        <PixelField cols={10} rows={10} density={0.5} fade="left" tones={["sage"]} seed={startsAt.length + Number(day)} motion="flow" className="absolute right-0 top-0 h-1/2 w-1/2 opacity-90" />
      )}
      <span className="text-[11px] uppercase tracking-wider">
        {formatWeekday(startsAt)}
        {!timeTbd && ` · ${formatTime(startsAt)}`}
      </span>
      <span className="leading-none">
        <span className={`block font-bold tracking-tight ${dayCls}`}>{day}</span>
        <span className="block text-sm uppercase tracking-wider">{month}</span>
      </span>
    </div>
  );
}
