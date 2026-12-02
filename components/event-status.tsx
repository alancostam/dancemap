import { connection } from "next/server";
import { copy } from "@/lib/copy";
import { eventPhase } from "@/lib/dates";

/** Selo dependente do relógio: renderizado na requisição. */
export async function EventStatus({
  startsAt,
  endsAt,
  timeTbd = false,
}: {
  startsAt: string;
  endsAt: string;
  timeTbd?: boolean;
}) {
  await connection();
  const phase = eventPhase(startsAt, endsAt);
  const label =
    phase === "ended" ? copy.event.ended : phase === "live" && !timeTbd ? copy.event.happeningNow : null;
  if (!label) return null;
  return (
    <span className="inline-flex bg-black px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
      {label}
    </span>
  );
}
